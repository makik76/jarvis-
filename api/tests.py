import json
import os
import tempfile
from unittest.mock import MagicMock, patch

from django.test import Client, TestCase

from api import utils, views


class UtilsProcessQueryTests(TestCase):
    def setUp(self):
        self.original_api_key = utils.AI_API_KEY
        utils.AI_API_KEY = "test-api-key"
        utils.conversation_history.clear()

    def tearDown(self):
        utils.AI_API_KEY = self.original_api_key
        utils.conversation_history.clear()

    @patch("api.utils.webbrowser.open")
    def test_search_google_command(self, mock_open):
        result = utils.process_query("search google for python testing")

        self.assertEqual(result, "Jarvis: Searching Google for python testing, sir.")
        mock_open.assert_called_once_with("https://www.google.com/search?q=python testing")

    @patch("api.utils.webbrowser.open")
    def test_open_youtube_command(self, mock_open):
        result = utils.process_query("open youtube")

        self.assertEqual(result, "Jarvis: Opening youtube, sir.")
        mock_open.assert_called_once_with("https://www.youtube.com")

    @patch("api.utils.pyautogui.hotkey")
    def test_open_desktop_command(self, mock_hotkey):
        result = utils.process_query("open desktop")

        self.assertEqual(result, "Jarvis: Certainly, sir. Showing desktop.")
        mock_hotkey.assert_called_once_with("win", "d")

    @patch("api.utils.os.system")
    def test_open_lock_command(self, mock_system):
        result = utils.process_query("open lock")

        self.assertEqual(result, "Jarvis: Locking the system, sir.")
        mock_system.assert_called_once_with("rundll32.exe user32.dll,LockWorkStation")

    @patch("api.utils.webbrowser.open")
    def test_chatgpt_command_opens_chatgpt(self, mock_open):
        result = utils.process_query("chatgpt")

        self.assertEqual(result, "Jarvis: Opening ChatGPT, sir.")
        mock_open.assert_called_once_with("https://chat.openai.com")

    @patch("api.utils.client.models.generate_content")
    def test_standard_ai_query_uses_gemini_model(self, mock_generate):
        response_mock = MagicMock()
        response_mock.text = "Hello, sir."
        mock_generate.return_value = response_mock

        result = utils.process_query("How are you?")

        self.assertEqual(result, "Hello, sir.")
        self.assertEqual(len(utils.conversation_history), 2)
        self.assertEqual(utils.conversation_history[0]["role"], "user")
        self.assertEqual(utils.conversation_history[1]["role"], "model")
        mock_generate.assert_called_once()

    @patch("api.utils.time.sleep", return_value=None)
    @patch("api.utils.client.models.generate_content")
    def test_rate_limited_ai_query_returns_rate_limited_message(self, mock_generate, mock_sleep):
        mock_generate.side_effect = Exception("429 Too Many Requests")

        result = utils.process_query("Tell me something")

        self.assertIn("rate-limited", result)
        self.assertEqual(mock_generate.call_count, 9)


class ViewsTests(TestCase):
    def setUp(self):
        self.client = Client()
        self.original_pid_file = views.LISTENER_PID_FILE
        self.pid_file_path = os.path.join(tempfile.gettempdir(), "jarvis_listener_test_pid.txt")
        views.LISTENER_PID_FILE = self.pid_file_path

        if os.path.exists(self.pid_file_path):
            os.remove(self.pid_file_path)

    def tearDown(self):
        if os.path.exists(self.pid_file_path):
            os.remove(self.pid_file_path)
        views.LISTENER_PID_FILE = self.original_pid_file

    def test_assistant_api_requires_prompt(self):
        response = self.client.post(
            "/api/ask",
            data=json.dumps({}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 400)
        self.assertEqual(response.json()["error"], "No prompt provided.")

    @patch("api.views.process_query")
    def test_assistant_api_returns_response(self, mock_process_query):
        mock_process_query.return_value = "Jarvis: Ready."

        response = self.client.post(
            "/api/ask",
            data=json.dumps({"prompt": "Hello"}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["response"], "Jarvis: Ready.")
        mock_process_query.assert_called_once_with("Hello")

    def test_toggle_listener_status_when_not_running(self):
        response = self.client.get("/api/listener/toggle")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["is_running"], False)

    @patch("api.views.subprocess.Popen")
    def test_toggle_listener_start(self, mock_popen):
        mock_process = MagicMock()
        mock_process.pid = 12345
        mock_popen.return_value = mock_process

        response = self.client.post(
            "/api/listener/toggle",
            data=json.dumps({"enable": True}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "started")
        self.assertEqual(response.json()["pid"], 12345)
        self.assertTrue(os.path.exists(self.pid_file_path))

    @patch("api.views.os.kill")
    def test_toggle_listener_stop(self, mock_kill):
        with open(self.pid_file_path, "w") as f:
            f.write("54321")

        response = self.client.post(
            "/api/listener/toggle",
            data=json.dumps({"enable": False}),
            content_type="application/json",
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["status"], "stopped")
        self.assertFalse(os.path.exists(self.pid_file_path))

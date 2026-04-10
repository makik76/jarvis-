import os
import time
import subprocess
import webbrowser
import re
import pyautogui
from dotenv import load_dotenv
from google import genai

load_dotenv()

AI_API_KEY = os.getenv("AI_API_KEY")

# Initialize Gemini client
client = genai.Client(api_key=AI_API_KEY)

# Conversation history for context
conversation_history = []

def process_query(prompt, retries=3):
    """
    Process the user query using Google Gemini API with retry logic.
    """
    if not AI_API_KEY or AI_API_KEY == "your_api_key_here":
        return "Jarvis: I need a valid API key in the .env file to think."

    prompt_lower = prompt.lower().strip()

    # Remove wake words and leading punctuation
    clean_prompt = prompt_lower
    for wake_word in ["hey jarvis", "hi jarvis", "hello jarvis", "jarvis"]:
        if clean_prompt.startswith(wake_word):
            clean_prompt = clean_prompt[len(wake_word):].strip()
            while clean_prompt and clean_prompt[0] in ",.!?:\";'- ":
                clean_prompt = clean_prompt[1:]
            break
            
    clean_prompt = clean_prompt.strip()

    # --- System Command Interception ---
    if "chatgpt" in clean_prompt or "chat gpt" in clean_prompt:
        webbrowser.open("https://chat.openai.com")
        return "Jarvis: Opening ChatGPT, sir."
        
    elif "antigravity" in clean_prompt:
        # A fun easter egg for Antigravity
        return "Jarvis: Antigravity is online and ready serving your requests, sir!"
            
    elif clean_prompt.startswith("search google for"):
        query = clean_prompt.replace("search google for", "").strip()
        if query:
            webbrowser.open(f"https://www.google.com/search?q={query}")
            return f"Jarvis: Searching Google for {query}, sir."
        else:
            return "Jarvis: What would you like me to search for?"
            
    elif clean_prompt.startswith("open "):
        target = clean_prompt[5:].strip()
        
        if target in ["setting", "settings", "system setting", "system settings", "control panel"]:
            try:
                os.startfile("ms-settings:")
            except Exception:
                subprocess.Popen(["cmd", "/C", "start", "ms-settings:"], shell=True)
            return "Jarvis: Right away, sir. Opening settings."
        
        # --- Desktop & Window Management ---
        if target in ["desktop", "show desktop", "minimize all", "minimize all windows"]:
            pyautogui.hotkey('win', 'd')
            return "Jarvis: Certainly, sir. Showing desktop."
            
        if target in ["lock", "lock pc", "lock computer"]:
            os.system("rundll32.exe user32.dll,LockWorkStation")
            return "Jarvis: Locking the system, sir."

        if target in ["close", "close window", "close app"]:
            pyautogui.hotkey('alt', 'f4')
            return "Jarvis: Closing the active window, sir."

        # --- System Control ---
        if "volume up" in target:
            for _ in range(5): pyautogui.press('volumeup')
            return "Jarvis: Volume increased, sir."
        if "volume down" in target:
            for _ in range(5): pyautogui.press('volumedown')
            return "Jarvis: Volume decreased, sir."
        if "mute" in target:
            pyautogui.press('volumemute')
            return "Jarvis: Audio muted, sir."
            
        # Fast dictionary for common websites
        websites = {
            "youtube": "https://www.youtube.com",
            "google": "https://www.google.com",
            "whatsapp": "https://web.whatsapp.com",
            "gmail": "https://mail.google.com",
            "facebook": "https://www.facebook.com",
            "twitter": "https://www.twitter.com",
            "github": "https://github.com",
            "netflix": "https://www.netflix.com",
        }
        if target in websites:
            webbrowser.open(websites[target])
            return f"Jarvis: Opening {target}, sir."
        
        # Very simple heuristic: if it has a period, assume it's a website
        if "." in target:
            if not target.startswith("http"):
                target = "https://" + target
            webbrowser.open(target)
            return f"Jarvis: Opening {target}, sir."
        else:
            # It is likely a local application (e.g., "sound cloud", "notepad", "vs code")
            try:
                # Use Windows Search to find and open the app
                pyautogui.press('win')
                time.sleep(0.5)
                pyautogui.write(target, interval=0.01)
                time.sleep(0.6) # Wait for Windows search to process
                pyautogui.press('enter')
                return f"Jarvis: Right away, sir. Opening {target}."
            except Exception as e:
                return f"Jarvis: I encountered an error attempting to launch {target}: {str(e)}"

    # --- Standard AI Chat (if no system command matched) ---

    # Add user message to history
    conversation_history.append({"role": "user", "parts": [{"text": prompt}]})

    # Models to try in order
    models = ["gemini-2.5-flash", "gemini-2.0-flash", "gemini-1.5-flash"]

    for model in models:
        for attempt in range(retries):
            try:
                response = client.models.generate_content(
                    model=model,
                    contents=prompt,
                    config={
                        "system_instruction": "You are Jarvis, a highly advanced, helpful, and slightly witty AI assistant inspired by Iron Man's Jarvis. You have full access to the user's local operating system via a backend automation engine. If the user asks to open settings, show the desktop, control volume, or lock the PC, you should confirm that you are doing it. Do not say you lack physical access, as your core is integrated with the system. Keep responses concise but insightful. Address the user respectfully. Do not use markdown formatting in responses.",
                        "max_output_tokens": 500,
                    }
                )
                result = response.text
                # Add assistant response to history
                conversation_history.append({"role": "model", "parts": [{"text": result}]})
                return result
            except Exception as e:
                error_msg = str(e)
                if "429" in error_msg or "RESOURCE_EXHAUSTED" in error_msg:
                    if attempt < retries - 1:
                        time.sleep(15)  # Wait 15 seconds before retry
                        continue
                    break  # Try next model
                elif "NOT_FOUND" in error_msg:
                    break  # Skip to next model
                elif "11001" in error_msg or "10060" in error_msg or "WinError" in error_msg:
                    return "Jarvis: Sir, I am having trouble connecting to the network right now. Please check your internet connection."
                return f"Jarvis Error: {error_msg}"

    return "Jarvis: I'm currently rate-limited across all models. Please wait about 60 seconds and try again. This is a free-tier limitation."

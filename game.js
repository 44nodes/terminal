document.addEventListener("DOMContentLoaded", () => {
  const output = document.getElementById("output");
  const input = document.getElementById("input");
  const display = document.getElementById("input-display");
  const terminal = document.getElementById("terminal");

  let state = "welcome";
  let challenges = [];
  let currentChallenge = null;
  let active = true;

  // Sync invisible input element with retro visual line
  if (input && display) {
    input.addEventListener("input", () => {
      display.textContent = input.value;
      scrollToBottom();
    });
  }

  // Refocus hidden input on screen clicks
  if (terminal && input) {
    terminal.addEventListener("click", () => {
      if (active) input.focus();
    });
  }

  // Scroll anchor helper
  function scrollToBottom() {
    if (output) {
      output.scrollTop = output.scrollHeight;
    }
  }

  // Monitor text insertions to auto-scroll output
  if (output) {
    const observer = new MutationObserver(() => scrollToBottom());
    observer.observe(output, { childList: true, subtree: true, characterData: true });
  }

  // Print text to the console
  function print(text) {
    if (!output) return;
    const formatted = text.replace(/\\n\\n/g, "<br><br>").replace(/\\n/g, "<br>");
    output.innerHTML += formatted + "<br>";
    scrollToBottom();
  }

  // Load CSV data dynamically
  async function loadCSV() {
    if (!window.NODE_FILE) {
      print(`[ERROR] ${window.NODE_ERROR || 'No CSV file specified. Scan a valid node.'}`);
      challenges = [];
      return;
    }

    try {
      const res = await fetch(window.NODE_FILE);
      if (!res.ok) {
        print(`[ERROR] Could not load CSV: ${window.NODE_FILE}`);
        challenges = [];
        return;
      }
      const text = await res.text();
      const rows = text.trim().split("\n").slice(1);
      challenges = rows.map(row => {
        const [title, description] = row.split(",");
        return { title, description };
      });
    } catch (error) {
      print(`[ERROR] Could not load CSV: ${window.NODE_FILE}`);
      if (error instanceof Error) {
        print(`[ERROR] ${error.message}`);
      }
      challenges = [];
    }
  }

  function randomChallenge() {
    return challenges[Math.floor(Math.random() * challenges.length)];
  }

  // Terminate session and lock reload
  function killSession() {
    active = false;
    if (input) {
      input.disabled = true;
      input.value = "";
    }
    if (display) {
      display.textContent = "";
      display.classList.remove("cursor-block");
    }

    try {
      sessionStorage.setItem('challenge-locked', '1');
    } catch (e) {}
  }

  function welcome() {
    print("=== 44 NODES - SECURE TERMINAL ===");
    print("Welcome PLAYER");
    print("Visit the rules page for game instructions");
    print("Type 'ready' to request assignment.");
  }

  // Input event handler
  if (input) {
    input.addEventListener("keydown", e => {
      if (e.key !== "Enter" || !active) return;

      const value = input.value.trim().toLowerCase();

      print("C:\\Users\\44nodes> " + value);

      input.value = "";
      if (display) display.textContent = "";

      if (state === "welcome") {
        if (value === "ready") {
          currentChallenge = randomChallenge();

          try {
            sessionStorage.setItem('challenge-locked', '1');
          } catch (e) {}

          print("");
          print("[CHALLENGE FOUND]");
          print("ASSIGNMENT: " + currentChallenge.title);
          print(currentChallenge.description);
          print("");
          print("Type 'accept' or 'decline'");

          state = "challenge";
        } else {
          print("Unknown command.");
        }
      } else if (state === "challenge") {
        if (value === "accept") {
          print("");
          print("[RULES]");
          print("- Do not disclose assignment");
          print("- Maintain terminal secrecy");
          print("- Send proof of mission completion to HQ");
          print("- Best of luck agent");
          print("Session terminated. This terminal will self destruct... close tab now.");

          killSession();
        } else if (value === "decline") {
          print("");
          print("Assignment declined.");
          print("Wait 7 minutes before requesting another challenge.");
          print("No cheating.... remember Someone is always watching");
          print("Try again soon agent");
          print("Session terminated. This terminal will self destruct... close tab now.");

          killSession();
        } else {
          print("Type 'accept' or 'decline'");
        }
      }
    });
  }

  // Check if session is locked
  try {
    if (sessionStorage.getItem('challenge-locked') === '1') {
      document.body.innerHTML = `
        <div id="header">
          <img id="header-icon" src="icon.png" alt="Node Icon">
          <span id="header-title">44 Nodes - Secure Terminal</span>
          <a href="rules.html">Rules</a>
        </div>
        <div style="color:#00ff66;font-family:monospace;padding:20px;text-align:center;max-width:700px;margin:80px auto 0 auto;line-height:1.6;text-shadow: 0 0 4px rgba(0,255,102,0.5);">
          [ACCESS LOCKED]<br><br>You must scan a valid Node to get a new challenge.<br><br>Session reload detected. Please close tab and try again.
        </div>
      `;
      return;
    }
  } catch (e) {}

  async function init() {
    await loadCSV();
    if (challenges.length > 0) {
      welcome();
    } else {
      print("ACCESS DENIED - Scan a valid node");
      killSession();
    }
  }

  init();
});

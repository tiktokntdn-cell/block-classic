import asyncio
import os
import edge_tts
from gtts import gTTS

# Microsoft's genuine cute child/girl English neural voice!
VOICE = "en-US-AnaNeural"

LINES_EN = {
    "single": [
        "Hehe, not bad! One row down, keep it going!",
        "Ooh, look at you clearing rows like a pro!",
        "Lucky clear! Don't celebrate too early, hehe!",
        "Nice move! Your fingers are getting super fast!",
        "Boom! One line gone, let's get another one!",
        "Awesome job! You're totally warming up now!",
        "Wait, was that skill or pure luck? Hehe!",
        "Sweet clear! Keep stacking, high score is waiting!",
        "Ooh fancy! Just one row though, show me more!",
        "Yay! You did it! Keep that rhythm going!"
    ],
    "combo": [
        "Whoa! Easy there champ, you're totally on fire!",
        "Boom shakalaka! That combo was insane, hehe!",
        "Ten out of ten! Teach me your secret moves!",
        "Unstoppable! Even the blocks are scared of you!",
        "OMG! Watch out or you'll crack the screen!",
        "Legendary combo! You're the boss of this tower!"
    ],
    "mega": [
        "NO WAY! Are you hacking?! Confess right now, hehe!",
        "Mind blown! You just wiped the whole tower clean!",
        "Absolute god mode! Take me as your apprentice!",
        "Kaboom! Block stacking champion is right here!"
    ],
    "danger": [
        "Uh oh, you're almost at the ceiling! Don't panic!",
        "Careful! Things are getting super spicy up there!"
    ],
    "gameover": [
        "Hehe, game over! Take a sip of water and crush it next round!",
        "Oopsie! Too tall! Hit replay and show them who's boss!",
        "So close! One more round, I know you got this!"
    ],
    "record": [
        "WHOA! New high score! You're an absolute legend!",
        "Record shattered! Brag about this one, hehe!"
    ]
}

OUT_DIR = r"C:\Users\Home\.gemini\antigravity\scratch\BlockClassic\LivePreview\audio\voices_en"

async def gen_one(sem, cat: str, idx: int, text: str):
    path = os.path.join(OUT_DIR, f"{cat}_{idx}.mp3")
    if os.path.exists(path) and os.path.getsize(path) > 6000:
        return path, os.path.getsize(path), "kept"
    async with sem:
        for _ in range(2):
            try:
                comm = edge_tts.Communicate(text, voice=VOICE)
                await asyncio.wait_for(comm.save(path), timeout=6.0)
                sz = os.path.getsize(path)
                if sz > 4000:
                    print(f"  OK en/{cat}_{idx}.mp3: {sz/1024:.1f} KB (AnaNeural)", flush=True)
                    return path, sz, "AnaNeural"
            except Exception:
                await asyncio.sleep(0.25)
        await asyncio.to_thread(lambda: gTTS(text, lang="en").save(path))
        sz = os.path.getsize(path)
        print(f"  OK en/{cat}_{idx}.mp3: {sz/1024:.1f} KB (gTTS-en)", flush=True)
        return path, sz, "gTTS-en"

async def main():
    os.makedirs(OUT_DIR, exist_ok=True)
    sem = asyncio.Semaphore(5)
    tasks = [gen_one(sem, cat, idx, text) for cat, arr in LINES_EN.items() for idx, text in enumerate(arr)]
    results = await asyncio.gather(*tasks)
    total = sum(r[1] for r in results)
    ana = sum(1 for r in results if r[2] == "AnaNeural")
    print(f"EN DONE: {len(results)} clips ({ana} AnaNeural), total = {total/1024:.1f} KB", flush=True)

if __name__ == "__main__":
    asyncio.run(main())

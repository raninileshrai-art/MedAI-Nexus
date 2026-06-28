/* ============================================
   MEDAI NEXUS V2
   PART 1
   UI + Animations + GPS
============================================ */

// =========================
// Smooth Scroll
// =========================

document.querySelectorAll("a").forEach(link => {

    link.addEventListener("click", function(e){

        const target = this.getAttribute("href");

        if(target.startsWith("#")){

            e.preventDefault();

            document.querySelector(target).scrollIntoView({

                behavior:"smooth"

            });

        }

    });

});


// =========================
// Hero Button
// =========================

const heroBtn = document.getElementById("start");

if(heroBtn){

    heroBtn.onclick = () => {

        alert("🤖 Welcome to MedAI Nexus!");

    };

}


// =========================
// Launch Button
// =========================

const launchBtn = document.getElementById("launch-ai");

if(launchBtn){

    launchBtn.onclick = () => {

        window.scrollTo({

            top:0,

            behavior:"smooth"

        });

    };

}


// =========================
// Counter Animation
// =========================

document.querySelectorAll(".stat-card h2").forEach(counter=>{

    if(counter.classList.contains("no-counter")) return;

    const target = parseInt(counter.innerText.replace(/\D/g,""));

    if(isNaN(target)) return;

    let value = 0;

    const timer = setInterval(()=>{

        value += Math.ceil(target/80);

        if(value >= target){

            value = target;

            clearInterval(timer);

        }

        counter.innerHTML = value + "+";

    },20);

});


// =========================
// AI Status Blink
// =========================

const status = document.querySelector(".status");

if(status){

    setInterval(()=>{

        status.style.opacity =
            status.style.opacity==="0.5" ? "1" : "0.5";

    },800);

}


// =========================
// Card Glow
// =========================

document.querySelectorAll(".dash-card,.quick-card,.price-card").forEach(card=>{

    card.addEventListener("mouseenter",()=>{

        card.style.boxShadow="0 0 30px rgba(0,212,255,.45)";

    });

    card.addEventListener("mouseleave",()=>{

        card.style.boxShadow="";

    });

});


// =========================
// GPS LOCATION
// =========================

window.userLatitude = null;
window.userLongitude = null;

function success(position){

    window.userLatitude = position.coords.latitude;
    window.userLongitude = position.coords.longitude;

    if(status){

        status.innerHTML="📍 Location Found";

    }

    console.log(window.userLatitude,window.userLongitude);

}

function error(){

    if(status){

        status.innerHTML="❌ Location Denied";

    }

}

function getLocation(){

    if(!navigator.geolocation){

        alert("Geolocation not supported.");

        return;

    }

    if(status){

        status.innerHTML="📍 Getting Location...";

    }

    navigator.geolocation.getCurrentPosition(success,error);

}

window.addEventListener("load",getLocation);
/* ============================================
   PART 2
   GEMINI AI CHAT + REPORT ANALYZER
============================================ */

// =========================
// AI CHAT
// =========================

const chatBox = document.getElementById("chat-box");
const input = document.getElementById("user-input");
const sendBtn = document.getElementById("send-btn");

function addMessage(message, sender){

    const div = document.createElement("div");

    div.className = sender === "user"
        ? "user-message"
        : "bot-message";

    div.innerHTML = message;

    chatBox.appendChild(div);

    chatBox.scrollTop = chatBox.scrollHeight;

}

async function sendMessage(){

    const message = input.value.trim();

    if(message === "") return;

    addMessage(message,"user");

    input.value = "";

    const typing = document.createElement("div");

    typing.className = "bot-message";

    typing.innerHTML = "🤖 MedAI is thinking...";

    chatBox.appendChild(typing);

    chatBox.scrollTop = chatBox.scrollHeight;

    try{

        const response = await fetch("/chat",{

            method:"POST",

            headers:{
                "Content-Type":"application/json"
            },

            body:JSON.stringify({

                message:message

            })

        });

        const data = await response.json();

        typing.remove();

        addMessage(data.reply,"bot");

    }

    catch(err){

        typing.remove();

        addMessage("❌ Server Error","bot");

        console.log(err);

    }

}

if(sendBtn){

    sendBtn.addEventListener("click",sendMessage);

}

if(input){

    input.addEventListener("keydown",(e)=>{

        if(e.key==="Enter"){

            sendMessage();

        }

    });

}



// =========================
// REPORT ANALYZER
// =========================

const reportFile = document.getElementById("report-file");
const analyzeBtn = document.getElementById("analyze-btn");
const reportResult = document.getElementById("report-result");

if(analyzeBtn){

    analyzeBtn.addEventListener("click",async()=>{

        if(reportFile.files.length===0){

            alert("Please select a report.");

            return;

        }

        reportResult.innerHTML="⏳ Uploading Report...";

        const formData = new FormData();

        formData.append("report",reportFile.files[0]);

        try{

            const response = await fetch("/upload-report",{

                method:"POST",

                body:formData

            });

            const data = await response.json();

            reportResult.innerHTML=data.message;

        }

        catch(err){

            reportResult.innerHTML="❌ Upload Failed.";

            console.log(err);

        }

    });

}
/* ============================================
   PART 3
   VOICE + SOS + HOSPITAL
============================================ */

// =========================
// VOICE ASSISTANT
// =========================

const voiceBtn = document.getElementById("voice-btn");

if(voiceBtn){

    const SpeechRecognition =
        window.SpeechRecognition ||
        window.webkitSpeechRecognition;

    if(SpeechRecognition){

        const recognition = new SpeechRecognition();

        recognition.lang = "en-US";
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        voiceBtn.onclick = ()=>{

            recognition.start();

            voiceBtn.innerHTML="🎙 Listening...";

        };

        recognition.onresult=(event)=>{

            input.value = event.results[0][0].transcript;

            voiceBtn.innerHTML="🎤 Speak";

        };

        recognition.onerror=()=>{

            voiceBtn.innerHTML="🎤 Speak";

            alert("Voice recognition failed.");

        };

        recognition.onend=()=>{

            voiceBtn.innerHTML="🎤 Speak";

        };

    }

    else{

        voiceBtn.style.display="none";

    }

}


// =========================
// SOS BUTTON
// =========================

const sosBtn = document.getElementById("sos-btn");

if(sosBtn){

    sosBtn.onclick=()=>{

        alert(
`🚨 MEDICAL EMERGENCY

Call your local emergency service immediately.

Use MedAI only for guidance.

Stay calm and seek nearby medical help.`
        );

    };

}


// =========================
// FIND HOSPITAL
// =========================

const hospitalBtn = document.getElementById("hospital-btn");

if(hospitalBtn){

    hospitalBtn.onclick=()=>{

        if(window.userLatitude && window.userLongitude){

            window.open(

`https://www.google.com/maps/search/hospital/@${window.userLatitude},${window.userLongitude},15z`,

"_blank"

);

        }

        else{

            alert("Location not available yet.");

        }

    };

}


console.log("✅ MedAI Nexus Loaded Successfully");
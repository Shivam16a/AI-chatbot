let inp = document.getElementById("prompt");
let chatcontainer = document.querySelector(".chat-container");
let image = document.querySelector("#image");
let imagebtn = document.querySelector("#image img");
let imageImput = document.querySelector("#image input")

const Api_Url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=AIzaSyBvKPs6NG2he8_wJ3tF6SIJga5RXVzsX7A";


let user = {
    message: null,
    file:{
        mime_type:null,
        data: null
    }
}

async function generateResponse(aiChatBox) {
    // user.data = aiChatBox;

    let RequestOption = {
        method: "POST",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            "contents": [
                {
                    "parts": [{ "text": String(user.message)},...(user.file.data ? [{ "inline_data": user.file }] : [])

                    ]
                }]
        })
    }

    try {
        let response = await fetch(Api_Url, RequestOption);
        let aidata = await response.json();
        let aiText = aidata.candidates[0].content.parts[0].text.replace(/\*\*(.*?)\*\*/g, "$1").trim();
        aiChatBox.querySelector(".ai-chat-area").innerHTML = aiText;
        //console.log(aiText);

    } catch (error) {
        console.log(error);
    }
    finally{
        chatcontainer.scrollTo({top:chatcontainer.scrollHeight,behavior:"smooth"})
        imagebtn.src=`img.svg`
        imagebtn.classList.remove("choose");
        user.file={};
    }


}

function createChatBox(html, classes) {
    let div = document.createElement("div");
    div.innerHTML = html;
    div.classList.add(classes);
    return div;
}

function handelchatResponse(message) {
    user.message = message;
    let html = `<img src="./user.png" alt="user" id="userimage" width="8%">
            <div class="user-chat-area">
                ${user.message}
                ${user.file.data?`<img src="data:${user.file.mime_type};base64,${user.file.data}" class="chooseing"/>`:""}
            </div>`
    inp.value = "";
    let userChatBox = createChatBox(html, "user-chat-box");
    chatcontainer.appendChild(userChatBox);

    chatcontainer.scrollTo({top:chatcontainer.scrollHeight,behavior:"smooth"});

    setTimeout(() => {
        let html = `<img src="./AI.webp" alt="ai" id="aiimage" width="8%">
            <div class="ai-chat-area">
            <img src="./loading.webp" alt="" width="50" id="load">
            </div>`
        let aiChatBox = createChatBox(html, "ai-chat-box");
        chatcontainer.appendChild(aiChatBox);
        generateResponse(aiChatBox);
    }, 600)

}


inp.addEventListener("keydown", (e) => {
    if (e.key == "Enter") {
        handelchatResponse(inp.value);
    }
});

imageImput.addEventListener("change",()=>{
    const file = imageImput.files[0];
    if(!file) return
    let reader = new FileReader()
    reader.onload = (e)=>{
        let base64string = e.target.result.split(",")[1];
        user.file = {      
            mime_type: file.type,
            data: base64string
        };
        imagebtn.src=`data:${user.file.mime_type};base64,${user.file.data}`
        imagebtn.classList.add("choose");
    }
    
    reader.readAsDataURL(file);
})

image.addEventListener("click",()=>{
    image.querySelector("input").click();
})



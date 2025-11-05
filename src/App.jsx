import styles from "./App.module.css"
import {createEffect, createSignal} from "solid-js";
import {serverUrl} from "./Static.js";
import beep from "./assets/893_01.mp3";



function App() {

    const [payload, setPayload] = createSignal({
        username: !localStorage.getItem("username") ? "匿名" : localStorage.getItem("username"), text: ""
    })

    const [textList, setTextList] = createSignal([])
    createEffect(() => {
        if (textList().length === 0) {
            return;
        }
        let toBe = "";
        for (let text of textList()) {
            toBe += text.text + "\n";
        }

    })
    async function LongPolling({textList, setTextList}) {
        try {
            const res = await fetch(serverUrl + `/api/v1/justtalk/justtalklongpolling?lastmessagetime=${textList().length === 0 ? 0 : new Date(textList()[textList().length - 1].sentTime).valueOf()}`)
            if (res.ok) {


                res.json().then( d => {
                    if(d[d.length - 1].username !== payload().username) {
                        let audio = new Audio(beep);
                        audio.play();
                    }
                    setTextList([...textList(), ...d])
                })
            }
        } catch (e) {
            console.log(e)
        }
        setTimeout(() => LongPolling({textList, setTextList}), 100);


    }
    LongPolling({textList, setTextList}).then(_ => null);

    function Submit() {
        if (!payload().username.length) {
            alert("请输入用户名")
            return;
        }
        if(!payload().text.length) {
            alert("请输入要发送的内容")
            return;
        }
        fetch(serverUrl + "/api/v1/justtalk/submit", {
            method: "POST",
            body: JSON.stringify({
                username: payload().username,
                text: payload().text,
            }), headers: {
                "Content-Type": "application/json",
            }
        }).then()
        setPayload({...payload(), text: ""});
    }

    return (
        <>
            <div style={{
                width: "100%",
                height: "100%",
                display: "flex",
                "flex-direction": "column",
                "background-color": "black"
            }}>
                <div style={{"flex-grow": 1, margin: "5px", "margin-bottom": "0px"}}>

                    <div style={{
                        resize: "none",
                        padding: "5px",
                        "box-sizing": "border-box",
                        width: "100%",
                        height: "100%",
                        "line-break": "anywhere"
                    }} id={"text-container"}
                    >
                        <div class={"text-piece"}>欢迎。Welcome.</div>
                        {

                            textList().map(elem => {
                                console.log(elem)
                               return  <>
                                    <div class={"text-piece"}><span style={{
                                        "background-color": "#0000FF",
                                        "padding-left": ".5rem",
                                        "padding-right": ".5rem"
                                    }}>{elem.username}@{new Date(elem.sentTime).toLocaleString()}</span> {elem.text}</div>
                                </>
                            })

                        }</div>

                </div>
                <div id={styles["BottomBar"]} style={{
                    display: "flex",
                    margin: "5px",
                    gap: "1px",
                    "border-style": "solid",
                    "border-width": "1px",


                }}>
                    <input id={"username"} onInput={(e) => {
                        localStorage.setItem("username", e.target.value)
                        setPayload({...payload(), username: e.target.value})
                    }} placeholder={"用户名"} value={payload().username}/>
                    <input onInput={(e) => {

                        setPayload({...payload(), text: e.target.value})

                    }} onKeyDown={(e) => {
                        if (e.key === "Enter") {
                            Submit()
                        }
                    }} value={payload().text} id={"text-field"} style={{"flex-grow": 1}} placeholder={"内容"}/>
                    <button id={"submit"} onClick={() => {
                        Submit();
                    }}
                    >发送
                    </button>
                </div>
            </div>
        </>
    );
}

export default App;

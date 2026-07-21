import os

import streamlit as st
from openai import OpenAI


st.set_page_config(page_title="NovaBank Robot Bot", page_icon=":material/smart_toy:", layout="wide")


def get_api_key() -> str:
    # Streamlit Cloud should store this in app secrets.
    secret_key = st.secrets.get("OPENAI_API_KEY", "") if hasattr(st, "secrets") else ""
    env_key = os.getenv("OPENAI_API_KEY", "")
    return (secret_key or env_key).strip()


def get_client() -> OpenAI:
    return OpenAI(api_key=get_api_key())


SYSTEM_PROMPT = """You are Robot Bot, a banking virtual assistant.
Rules:
1) Be concise, polite, and practical.
2) Never claim to execute real transactions.
3) For account-specific requests, explain this is a demo and advise official bank channels.
4) Share safety guidance for fraud, card loss, and suspicious activity.
"""


def ask_bot(user_message: str) -> str:
    client = get_client()
    response = client.chat.completions.create(
        model="gpt-4o-mini",
        temperature=0.3,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
    )
    return response.choices[0].message.content or "I could not generate a response."


st.title("NovaBank Full Website Companion")
st.caption("Deploy-ready Streamlit entry for Robot Bot on Streamlit Community Cloud")

left, right = st.columns([1.2, 0.8])

with left:
    st.subheader("Banking Robot Bot")
    st.write(
        "Ask about cards, transfers, loan FAQs, fraud prevention, statements, and digital banking help."
    )

    if "chat_messages" not in st.session_state:
        st.session_state.chat_messages = [
            {
                "role": "assistant",
                "content": "Hello. I am Robot Bot. How can I help you with banking today?",
            }
        ]

    for msg in st.session_state.chat_messages:
        with st.chat_message("assistant" if msg["role"] == "assistant" else "user"):
            st.write(msg["content"])

    user_input = st.chat_input("Type your banking question")
    if user_input:
        st.session_state.chat_messages.append({"role": "user", "content": user_input})
        with st.chat_message("user"):
            st.write(user_input)

        try:
            with st.chat_message("assistant"):
                with st.spinner("Robot Bot is thinking..."):
                    bot_reply = ask_bot(user_input)
                st.write(bot_reply)

            st.session_state.chat_messages.append({"role": "assistant", "content": bot_reply})
        except Exception as ex:
            st.error(f"Error: {ex}")

with right:
    st.subheader("Deployment Notes")
    st.info(
        "Set OPENAI_API_KEY in Streamlit Cloud secrets before chatting.\n\n"
        "This Streamlit app is added to resolve the main file path requirement."
    )
    st.markdown("### Suggested main file path")
    st.code("streamlit_app.py")

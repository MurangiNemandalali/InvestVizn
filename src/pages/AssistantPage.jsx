import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ASSISTANT_NAME, mockReply, sampleConversations, suggestedPrompts } from "../data/mockAssistant";
import styles from "./AssistantPage.module.css";

const REPLY_DELAY_MS = 1200;

function renderInline(text) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

// Minimal markdown: paragraphs, "- " bullet lists and **bold**.
function MessageContent({ text }) {
  return text.split("\n\n").map((block, i) => {
    const lines = block.split("\n");
    const bullets = lines.filter((l) => l.startsWith("- "));
    if (!bullets.length) return <p key={i}>{renderInline(block)}</p>;
    const lead = lines.filter((l) => !l.startsWith("- "));
    return (
      <Fragment key={i}>
        {lead.length > 0 && <p>{renderInline(lead.join(" "))}</p>}
        <ul>
          {bullets.map((b, j) => (
            <li key={j}>{renderInline(b.slice(2))}</li>
          ))}
        </ul>
      </Fragment>
    );
  });
}

function Message({ message }) {
  const isUser = message.role === "user";
  return (
    <div className={`${styles.message} ${isUser ? styles.userMessage : styles.assistantMessage}`}>
      {!isUser && (
        <span className={styles.avatar} aria-hidden="true">
          IV
        </span>
      )}
      <div className={styles.bubble}>
        <MessageContent text={message.content} />
        {message.sources?.length > 0 && (
          <div className={styles.sources}>
            <span>Sources:</span>
            {message.sources.map((s) => (
              <Link key={s.to} to={s.to}>
                {s.label} →
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function AssistantPage() {
  const [conversations, setConversations] = useState(sampleConversations);
  const [activeId, setActiveId] = useState(null);
  const [draft, setDraft] = useState("");
  const [pendingId, setPendingId] = useState(null);
  const timers = useRef([]);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  const active = conversations.find((c) => c.id === activeId);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [active?.messages.length, pendingId]);

  function appendMessage(id, message) {
    setConversations((list) => list.map((c) => (c.id === id ? { ...c, messages: [...c.messages, message] } : c)));
  }

  function send(text) {
    const question = text.trim();
    if (!question || pendingId) return;
    let id = activeId;
    if (!active) {
      id = crypto.randomUUID();
      const title = question.length > 40 ? `${question.slice(0, 40)}…` : question;
      setConversations((list) => [{ id, title, messages: [] }, ...list]);
      setActiveId(id);
    }
    appendMessage(id, { role: "user", content: question });
    setDraft("");
    setPendingId(id);
    timers.current.push(
      setTimeout(() => {
        appendMessage(id, { role: "assistant", content: mockReply(question) });
        setPendingId(null);
      }, REPLY_DELAY_MS),
    );
  }

  function handleKeyDown(event) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send(draft);
    }
  }

  function startNewChat() {
    setActiveId(null);
    setDraft("");
    inputRef.current?.focus();
  }

  return (
    <div className={styles.shell}>
      <aside className={styles.history}>
        <button type="button" className={styles.newChat} onClick={startNewChat}>
          ＋ New chat
        </button>
        <p className={styles.historyLabel}>Recent</p>
        <ul>
          {conversations.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={c.id === activeId ? styles.historyActive : ""}
                aria-current={c.id === activeId}
                onClick={() => setActiveId(c.id)}
              >
                💬 {c.title}
              </button>
            </li>
          ))}
        </ul>
        <p className={styles.historyNote}>Conversations are not saved.</p>
      </aside>

      <section className={styles.chat} aria-label={ASSISTANT_NAME}>
        <header className={styles.chatHeader}>
          <span>
            <strong>{ASSISTANT_NAME}</strong> <span className={styles.preview}>Preview</span>
          </span>
          <span className={styles.headerNote}>Answers questions about anything in InvestVizn</span>
        </header>

        <div className={styles.messages}>
          {active ? (
            <>
              {active.messages.map((m, i) => (
                <Message key={i} message={m} />
              ))}
              {pendingId === active.id && (
                <div className={`${styles.message} ${styles.assistantMessage}`}>
                  <span className={styles.avatar} aria-hidden="true">
                    IV
                  </span>
                  <div className={`${styles.bubble} ${styles.typing}`} aria-label="Assistant is typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </>
          ) : (
            <div className={styles.welcome}>
              <span className={styles.welcomeLogo} aria-hidden="true">
                IV
              </span>
              <h1>How can I help you today?</h1>
              <p>Ask about clients, portfolios, PMs and teams, fund managers, TAA views, meeting notes or your schedule.</p>
              <div className={styles.suggestions}>
                {suggestedPrompts.map((p) => (
                  <button key={p.title} type="button" onClick={() => send(p.title)}>
                    <span aria-hidden="true">{p.icon}</span>
                    <strong>{p.title}</strong>
                    <span>{p.detail}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <form
          className={styles.composer}
          onSubmit={(e) => {
            e.preventDefault();
            send(draft);
          }}
        >
          <textarea
            ref={inputRef}
            rows={1}
            aria-label="Message"
            placeholder={`Message ${ASSISTANT_NAME}…`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button type="submit" aria-label="Send" disabled={!draft.trim() || Boolean(pendingId)}>
            ↑
          </button>
        </form>
        <p className={styles.disclaimer}>
          Demo only: the assistant isn't connected to an AI model, and the example chats use sample data.
        </p>
      </section>
    </div>
  );
}

export default AssistantPage;

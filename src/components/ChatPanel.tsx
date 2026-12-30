import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import ReactMarkdown from 'react-markdown'
import {
  type BackendClient,
  BackendServiceError,
  type ResponseMessage,
  type WorkflowStep,
} from '../services/BackendService'

type ChatMessage = ResponseMessage & {
  id: string
  workflow?: WorkflowStep[]
}

type ChatPanelProps = {
  backend: BackendClient
  onWorkflowSelect: (workflow: WorkflowStep[]) => void
}

function ChatPanel({ backend, onWorkflowSelect }: ChatPanelProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const messagesContainerRef = useRef<HTMLOListElement>(null)
  const isMounted = useRef(false)

  useEffect(() => {
    isMounted.current = true
    return () => { isMounted.current = false }
  }, [])

  useEffect(() => {
    const messagesContainer = messagesContainerRef.current
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight
    }
  }, [messages])

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()

    const content = input.trim()
    if (!content || isLoading) {
      return
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content,
    }
    const conversation: ResponseMessage[] = [
      ...messages.map(({ role, content: messageContent }) => ({
        role,
        content: messageContent,
      })),
      { role: userMessage.role, content: userMessage.content },
    ]

    setMessages((currentMessages) => [...currentMessages, userMessage])
    setInput('')
    setErrorMessage('')
    setIsLoading(true)

    try {
      const response = await backend.createResponse(conversation)
      if (!isMounted.current) {
        return
      }
      onWorkflowSelect(response.workflow)
      setMessages((currentMessages) => [
        ...currentMessages,
        {
          id: crypto.randomUUID(),
          role: 'assistant',
          content: response.text,
          workflow: response.workflow,
        },
      ])
    } catch (error: unknown) {
      setMessages((currentMessages) =>
        currentMessages.filter((message) => message.id !== userMessage.id),
      )
      setInput(content)
      setErrorMessage(
        error instanceof BackendServiceError
          ? error.message
          : 'Could not reach the backend. Check that it is running and the URL is correct.',
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section
      aria-busy={isLoading}
      className="chat-panel"
      aria-label="Chat"
    >
      {messages.length === 0 ? (
        <p className="chat-empty">No messages yet.</p>
      ) : (
        <ol
          className="chat-messages"
          aria-live="polite"
          ref={messagesContainerRef}
        >
          {messages.map((message) => (
            <li
              className={`chat-message chat-message--${message.role}`}
              key={message.id}
            >
              <span className="chat-message__author">
                {message.role === 'user' ? 'You' : 'Assistant'}
              </span>
              <div className="chat-message__content">
                {message.role === 'assistant' ? (
                  <ReactMarkdown
                    components={{
                      a: ({ children, href }) => (
                        <a href={href} rel="noopener noreferrer" target="_blank">
                          {children}
                        </a>
                      ),
                    }}
                  >
                    {message.content}
                  </ReactMarkdown>
                ) : (
                  message.content
                )}
              </div>
              {message.role === 'assistant' && message.workflow && (
                <button
                  className="chat-message__workflow-button"
                  onClick={() => onWorkflowSelect(message.workflow ?? [])}
                  type="button"
                >
                  Agent steps
                </button>
              )}
            </li>
          ))}
        </ol>
      )}

      {isLoading && (
        <p className="chat-status" role="status">
          Assistant is thinking...
        </p>
      )}
      {errorMessage && (
        <p className="chat-error" role="alert">
          {errorMessage}
        </p>
      )}

      <form className="chat-form" onSubmit={handleSubmit}>
        <label htmlFor="chat-input">Your message</label>
        <div className="chat-form__controls">
          <textarea
            disabled={isLoading}
            id="chat-input"
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (
                event.key === 'Enter' &&
                !event.shiftKey &&
                !event.nativeEvent.isComposing
              ) {
                event.preventDefault()
                event.currentTarget.form?.requestSubmit()
              }
            }}
            placeholder="Schreibe deine Frage..."
            rows={4}
            value={input}
          />
          <button disabled={!input.trim() || isLoading} type="submit">
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default ChatPanel

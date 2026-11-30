import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Bot, Sparkles, UserRound } from 'lucide-react';
import type { BankDataset } from '../types';
import { answerQuestion } from '../lib/assistant';

type Message = { id: number; role: 'assistant' | 'user'; text: string };

const suggestions = [
  'Qual é o meu saldo disponível?',
  'Quanto devo no cartão?',
  'Quais são meus três maiores gastos?',
  'Mostre as últimas transações.',
];

export function ChatPanel({ dataset }: { dataset: BankDataset }) {
  const [messages, setMessages] = useState<Message[]>([
    { id: 1, role: 'assistant', text: 'Olá! Sou o Compra Consciente. Posso explicar seus saldos, cartões e hábitos de gastos com base nos dados carregados. O que você gostaria de saber?' },
  ]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), [messages]);

  function send(text = input) {
    const clean = text.trim();
    if (!clean) return;
    const userMessage: Message = { id: Date.now(), role: 'user', text: clean };
    const response: Message = { id: Date.now() + 1, role: 'assistant', text: answerQuestion(clean, dataset) };
    setMessages((current) => [...current, userMessage, response]);
    setInput('');
  }

  return (
    <section className="chat-card" aria-label="Conversa com o assistente financeiro">
      <div className="chat-heading">
        <div className="chat-avatar"><Bot size={19} /></div>
        <div><h2>Converse com seus dados</h2><p>Respostas em português, com base no conjunto carregado</p></div>
        <span className="online-dot" title="Assistente local ativo" />
      </div>
      <div className="chat-messages">
        {messages.map((message) => (
          <div className={`message-row ${message.role}`} key={message.id}>
            <div className={`message-avatar ${message.role}`}>{message.role === 'assistant' ? <Bot size={15} /> : <UserRound size={15} />}</div>
            <div className="message-bubble">{message.text}</div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
      <div className="suggestions-label"><Sparkles size={13} /> Experimente perguntar</div>
      <div className="suggestions">
        {suggestions.map((suggestion) => <button key={suggestion} onClick={() => send(suggestion)}>{suggestion}</button>)}
      </div>
      <form className="chat-input" onSubmit={(event) => { event.preventDefault(); send(); }}>
        <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Pergunte sobre suas finanças..." aria-label="Digite sua pergunta" />
        <button type="submit" aria-label="Enviar pergunta" disabled={!input.trim()}><ArrowUp size={18} /></button>
      </form>
      <p className="chat-footnote">Assistente demonstrativo baseado em regras locais; não é aconselhamento financeiro.</p>
    </section>
  );
}

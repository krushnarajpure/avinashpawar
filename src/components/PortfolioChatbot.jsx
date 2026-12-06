import { useEffect, useRef, useState } from 'react';
import { FaComments, FaPaperPlane, FaTimes } from 'react-icons/fa';
import { usePortfolio } from '../context/PortfolioContext';

const QUICK_QUESTIONS = [
  'About website',
  'Skills',
  'Projects',
  'How to contact?',
];

const PortfolioChatbot = () => {
  const { portfolio } = usePortfolio();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: 'Hi! I can tell you about this website, Krushna’s skills, projects, experience, and contact details.',
    },
  ]);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getAnswer = (question) => {
    const text = question.toLowerCase();
    const profile = portfolio.profile || {};
    const skills = (portfolio.skills || []).filter((item) => item.published !== false);
    const projects = (portfolio.projects || []).filter((item) => item.published !== false);
    const experience = (portfolio.experience || []).filter((item) => item.published !== false);
    const education = (portfolio.education || []).filter((item) => item.published !== false);
    const certificates = (portfolio.certificates || []).filter((item) => item.published !== false);
    const achievements = (portfolio.achievements || []).filter((item) => item.published !== false);

    if (/(website|portfolio|about|who|माहिती|कोण|याबद्दल|बद्दल)/.test(text)) {
      return `${profile.name || 'Krushna'} is ${profile.title || 'a developer'} based in ${profile.location || 'India'}. ${profile.intro || ''} This website shows his profile, education, skills, projects, certificates, achievements, experience, and contact details.`;
    }
    if (/(skill|technology|tech stack|कौशल्य|स्किल|technology)/.test(text)) {
      const names = skills.map((item) => item.name).filter(Boolean);
      return names.length
        ? `The main skills shown on this website are: ${names.join(', ')}.`
        : 'Skill information is currently being updated.';
    }
    if (/(project|work|काम|प्रोजेक्ट)/.test(text)) {
      if (!projects.length) return 'Project information is currently being updated.';
      return `Featured projects include ${projects.map((item) => item.title).filter(Boolean).join(', ')}. You can open the Projects section to see descriptions, technologies, GitHub links, and live demos.`;
    }
    if (/(experience|intern|job|work|अनुभव|इंटर्न)/.test(text)) {
      if (!experience.length) return 'Experience information is currently being updated.';
      return experience.map((item) => `${item.title} at ${item.company}${item.current ? ' (current)' : ''}`).join('; ');
    }
    if (/(education|study|college|degree|शिक्षण|कॉलेज|पदवी)/.test(text)) {
      if (!education.length) return 'Education information is currently being updated.';
      return education.map((item) => `${item.degree} from ${item.institution}`).join('; ');
    }
    if (/(certificate|certification|प्रमाणपत्र|सर्टिफिकेट)/.test(text)) {
      if (!certificates.length) return 'Certificates are currently being updated.';
      return `Available certificates include ${certificates.map((item) => item.title).filter(Boolean).join(', ')}.`;
    }
    if (/(achievement|award|prize|win|पुरस्कार|यश|हॅकathon)/.test(text)) {
      if (!achievements.length) return 'Achievements are currently being updated.';
      return achievements.map((item) => `${item.title} — ${item.event || item.organization || ''}`).join('; ');
    }
    if (/(contact|email|phone|call|message|संपर्क|ईमेल|फोन|message)/.test(text)) {
      return `You can contact ${profile.name || 'Krushna'} by email at ${profile.email || 'the email shown in the Contact section'}, phone at ${profile.phone || 'the phone shown on the website'}, or use the Contact form.${profile.location ? ` Location: ${profile.location}.` : ''}`;
    }
    if (/(hire|available|availability|job|कामासाठी|नोकरी|available)/.test(text)) {
      return `${profile.availability || 'Please check the availability status'}.\n${profile.name || 'Krushna'} is open to discussing projects and opportunities. Use the contact form or email for a quick response.`;
    }
    if (/(resume|cv|resum|रिज्युमे)/.test(text)) {
      return profile.resume
        ? `You can download or view the resume from the Resume button on the website: ${profile.resume}`
        : 'The resume is not currently available.';
    }
    if (/(hello|hi|hey|namaste|नमस्कार|हाय)/.test(text)) {
      return 'Namaste! 😊 Ask me about this website, skills, projects, experience, education, achievements, or contact details.';
    }
    if (/(thank|thanks|धन्यवाद)/.test(text)) {
      return 'You’re welcome! Let me know if you have another question.';
    }

    return 'I can answer questions about this portfolio—about the owner, skills, projects, education, experience, certificates, achievements, resume, availability, or contact details. Try asking: “What projects are listed?”';
  };

  const sendMessage = (text = input) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    setMessages((current) => [
      ...current,
      { role: 'user', text: trimmed },
      { role: 'bot', text: getAnswer(trimmed) },
    ]);
    setInput('');
  };

  return (
    <div className="portfolio-chatbot">
      {isOpen && (
        <div className="chatbot-panel" role="dialog" aria-label="Portfolio assistant">
          <header className="chatbot-header">
            <div>
              <span className="chatbot-status" />
              <strong>Portfolio Assistant</strong>
            </div>
            <button
              type="button"
              className="chatbot-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              <FaTimes />
            </button>
          </header>

          <div className="chatbot-messages" aria-live="polite">
            {messages.map((message, index) => (
              <div
                key={`${message.role}-${index}`}
                className={`chatbot-message ${message.role}`}
              >
                {message.text}
              </div>
            ))}
            <div className="chatbot-suggestions">
              {QUICK_QUESTIONS.map((question) => (
                <button
                  key={question}
                  type="button"
                  onClick={() => sendMessage(question)}
                >
                  {question}
                </button>
              ))}
            </div>
            <div ref={messagesEndRef} />
          </div>

          <form className="chatbot-form" onSubmit={(event) => { event.preventDefault(); sendMessage(); }}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about the website..."
              aria-label="Chat message"
              maxLength={300}
            />
            <button type="submit" aria-label="Send message">
              <FaPaperPlane />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="chatbot-launcher"
        onClick={() => setIsOpen((current) => !current)}
        aria-label={isOpen ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={isOpen}
      >
        {isOpen ? <FaTimes /> : (
          <>
            <FaComments />
            <span>Chat</span>
          </>
        )}
      </button>
    </div>
  );
};

export default PortfolioChatbot;

import { useState } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';
import { Modal } from './Modal';

export const ChatbotIcon = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages] = useState([
    { id: 1, text: 'Hi! I can help you navigate the Community Help Exchange.', isBot: true },
  ]);

  const responses = [
    'How can I create a help request?',
    'How do I verify my account?',
    'What is a trust score?',
    'How do I join a community group?',
  ];

  const cannedResponses = {
    'How can I create a help request?': 'Go to Help Requests page and click "Create Request". Fill out the form with what you need.',
    'How do I verify my account?': 'Account verification happens automatically after you complete your first successful help exchange.',
    'What is a trust score?': 'Trust score is calculated based on your community interactions, completed exchanges, and reviews from neighbors.',
    'How do I join a community group?': 'Visit the Community Groups page, browse available groups, and click "Join" on any group you\'re interested in.',
  };

  const [currentResponse, setCurrentResponse] = useState(null);

  const handleQuestion = (question) => {
    setCurrentResponse(cannedResponses[question] || 'I\'m still learning! Please contact support for more specific questions.');
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-sage hover:bg-sage/90 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110"
        aria-label="Chatbot"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Community Help Assistant"
        size="md"
      >
        <div className="space-y-4">
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}
              >
                <div
                  className={`max-w-[80%] rounded-lg px-4 py-2 ${
                    msg.isBot
                      ? 'bg-offwhite text-charcoal'
                      : 'bg-sage text-white'
                  }`}
                >
                  <p className="text-sm">{msg.text}</p>
                </div>
              </div>
            ))}
            {currentResponse && (
              <div className="flex justify-start">
                <div className="max-w-[80%] rounded-lg px-4 py-2 bg-offwhite text-charcoal">
                  <p className="text-sm">{currentResponse}</p>
                </div>
              </div>
            )}
          </div>

          <div className="border-t pt-4">
            <p className="text-sm font-medium mb-2">Quick Questions:</p>
            <div className="space-y-2">
              {responses.map((response, idx) => (
                <button
                  key={idx}
                  onClick={() => handleQuestion(response)}
                  className="w-full text-left text-sm text-sage hover:bg-sage/10 p-2 rounded-lg transition-colors"
                >
                  {response}
                </button>
              ))}
            </div>
          </div>
        </div>
      </Modal>
    </>
  );
};

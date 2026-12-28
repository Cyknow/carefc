'use client';

import { useState } from 'react';

export const useSupport = () => {
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [subscribed, setSubscribed] = useState(false);
  
  const toggleFaq = (index: number) => {
    setActiveFaq(activeFaq === index ? null : index);
  };

  // Gmail-style "Direct Transmission" logic
  const handleDirectSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const name = formData.get('name');
    const subject = formData.get('subject');
    const message = formData.get('message');
    
    // Construct mailto link
    const mailtoLink = `mailto:ctsnlgroup@gmail.com?subject=${subject} from ${name}&body=${message}`;
    window.location.href = mailtoLink;
  };

  return { activeFaq, toggleFaq, subscribed, setSubscribed, handleDirectSubmit };
};
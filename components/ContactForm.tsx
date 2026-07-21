'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z.string().optional(),
  propertyLocation: z.string().optional(),
  message: z.string().min(10, 'Message is too short'),
});

type ContactFormData = z.infer<typeof contactSchema>;

export default function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<ContactFormData>();

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      if (res.ok) {
        setSubmitSuccess(true);
        reset();
      }
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitSuccess) {
    return (
      <div className="text-center py-12 bg-bg-card rounded-2xl border border-border-subtle">
        <svg
          className="w-16 h-16 text-accent-terracotta mx-auto mb-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <h3 className="text-2xl font-bold mb-4 text-text-primary">Thank You!</h3>
        <p className="text-text-muted">We'll get back to you shortly.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-bg-card p-8 rounded-2xl border border-border-subtle"
    >
      <div className="mb-6">
        <label htmlFor="name" className="block font-semibold mb-2 text-text-primary">
          Name *
        </label>
        <input
          id="name"
          type="text"
          {...register('name')}
          className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted"
          placeholder="Your name"
        />
        {errors.name && <p className="text-red-400 text-sm mt-2">{errors.name.message}</p>}
      </div>

      <div className="mb-6">
        <label htmlFor="email" className="block font-semibold mb-2 text-text-primary">
          Email *
        </label>
        <input
          id="email"
          type="email"
          {...register('email')}
          className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted"
          placeholder="your@email.com"
        />
        {errors.email && <p className="text-red-400 text-sm mt-2">{errors.email.message}</p>}
      </div>

      <div className="mb-6">
        <label htmlFor="phone" className="block font-semibold mb-2 text-text-primary">
          Phone
        </label>
        <input
          id="phone"
          type="tel"
          {...register('phone')}
          className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted"
          placeholder="+250 788 xxx xxx"
        />
      </div>

      <div className="mb-6">
        <label htmlFor="propertyLocation" className="block font-semibold mb-2 text-text-primary">
          Property Location
        </label>
        <input
          id="propertyLocation"
          type="text"
          {...register('propertyLocation')}
          className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted"
          placeholder="Where is your property located?"
        />
      </div>

      <div className="mb-8">
        <label htmlFor="message" className="block font-semibold mb-2 text-text-primary">
          Message *
        </label>
        <textarea
          id="message"
          rows={5}
          {...register('message')}
          className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted"
          placeholder="Tell us about your needs..."
        />
        {errors.message && <p className="text-red-400 text-sm mt-2">{errors.message.message}</p>}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="w-full bg-accent-terracotta text-white py-3 rounded-lg font-bold hover:bg-accent-terracotta-hover transition disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-terracotta-soft min-h-[44px]"
      >
        {isSubmitting ? 'Sending...' : 'Send Message'}
      </button>
    </form>
  );
}

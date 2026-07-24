'use client';

import { useState, useRef } from 'react';
import { X, Calendar, Clock, MapPin, MessageSquare } from 'lucide-react';
import { useForm, useController } from 'react-hook-form';
import { z } from 'zod';
import PhoneInput from '../ui/PhoneInput';

const inspectionSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Invalid email'),
  phone: z
    .string()
    .max(20, 'Phone number too long (max 20 characters)')
    .regex(/^[0-9+\s]*$/, 'Only numbers, +, and spaces allowed')
    .refine(
      (value) => value === '' || value.replace(/\D/g, '').length >= 7,
      'Please enter a valid phone number'
    )
    .optional(),
  propertyAddress: z.string().min(5, 'Property address is required'),
  preferredDate: z
    .string()
    .optional()
    .refine(
      (value) => !value || value >= new Date().toISOString().split('T')[0],
      'Please choose today or a future date'
    ),
  preferredTime: z.string().optional(),
  notes: z.string().optional(),
});

type InspectionFormData = z.infer<typeof inspectionSchema>;

export default function RequestInspectionDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    reset,
    setValue,
    setError,
    clearErrors,
  } = useForm<InspectionFormData>();

  // Phone field controller
  const { field: phoneField } = useController({
    name: 'phone',
    control,
  });

  const dateInputRef = useRef<HTMLInputElement>(null);
  const preferredDateField = register('preferredDate');

  // Get today's date as YYYY-MM-DD for min attribute
  const getTodayString = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const onSubmit = async (data: InspectionFormData) => {
    const validationResult = inspectionSchema.safeParse(data);

    if (!validationResult.success) {
      validationResult.error.issues.forEach((issue) => {
        const fieldName = issue.path[0];
        if (typeof fieldName === 'string') {
          setError(fieldName as keyof InspectionFormData, { message: issue.message });
        }
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/inspection-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validationResult.data),
      });

      if (res.ok) {
        setSubmitSuccess(true);
        reset();
      } else {
        throw new Error('Failed to submit');
      }
    } catch (error) {
      console.error('Error submitting inspection request:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const openDatePicker = () => {
    if (!dateInputRef.current) return;

    if (typeof dateInputRef.current.showPicker === 'function') {
      dateInputRef.current.showPicker();
    } else {
      dateInputRef.current.focus();
      dateInputRef.current.click();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed right-0 top-1/2 -translate-y-1/2 z-50 flex items-center gap-3 bg-[#C85228] text-white px-5 py-4 rounded-l-2xl shadow-2xl hover:bg-[#B0431F] transition-all duration-300 hover:scale-105 active:scale-95 shadow-glow-terracotta-soft"
      >
        <Calendar className="w-6 h-6" />
        <span className="hidden sm:block font-semibold text-sm">Request Inspection</span>
      </button>

      {/* Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Drawer */}
      {isOpen && (
        <div className="fixed inset-y-0 right-0 w-full max-w-md bg-white z-50 shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
          {/* Drawer Header */}
          <div className="bg-[#1E293B] text-white px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Calendar className="w-6 h-6" />
              <h2 className="text-xl font-bold">Request Property Inspection</h2>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-2 hover:bg-white/20 rounded-full transition-colors min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Drawer Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {submitSuccess ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Calendar className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-text-primary mb-4">Thank You!</h3>
                <p className="text-text-body mb-8">Your inspection request has been submitted. We'll contact you shortly to confirm.</p>
                <button
                  onClick={() => {
                    setSubmitSuccess(false);
                    setIsOpen(false);
                  }}
                  className="w-full bg-accent-terracotta text-white py-3 rounded-lg font-bold hover:bg-accent-terracotta-hover transition disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-terracotta-soft min-h-[44px]"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                <div>
                  <label htmlFor="drawer-name" className="block font-semibold mb-2 text-text-primary">
                    Full Name *
                  </label>
                  <input
                    id="drawer-name"
                    type="text"
                    {...register('name')}
                    className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted min-h-[44px]"
                    placeholder="Your full name"
                  />
                  {errors.name && <p className="text-red-500 text-sm mt-2">{errors.name.message}</p>}
                </div>

                <div>
                  <label htmlFor="drawer-email" className="block font-semibold mb-2 text-text-primary">
                    Email Address *
                  </label>
                  <input
                    id="drawer-email"
                    type="email"
                    {...register('email')}
                    className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted min-h-[44px]"
                    placeholder="your@email.com"
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-2">{errors.email.message}</p>}
                </div>

                <div>
                  <PhoneInput
                    id="drawer-phone"
                    label="Phone Number"
                    leftIcon={<MessageSquare className="w-5 h-5 text-text-muted" />}
                    value={phoneField.value}
                    onChange={(sanitized: string) => {
                      setValue('phone', sanitized, { shouldValidate: true, shouldDirty: true });
                      if (!sanitized || sanitized.replace(/\D/g, '').length >= 7) {
                        clearErrors('phone');
                      }
                    }}
                    onBlur={phoneField.onBlur}
                    error={errors.phone?.message}
                  />
                </div>

                <div>
                  <label htmlFor="drawer-address" className="block font-semibold mb-2 text-text-primary">
                    Property Address *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <MapPin className="w-5 h-5 text-text-muted" />
                    </div>
                    <input
                      id="drawer-address"
                      type="text"
                      {...register('propertyAddress')}
                      className="w-full pl-12 pr-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted min-h-[44px]"
                      placeholder="Property location in Rwanda"
                    />
                  </div>
                  {errors.propertyAddress && <p className="text-red-500 text-sm mt-2">{errors.propertyAddress.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="drawer-date" className="block font-semibold mb-2 text-text-primary">
                      Preferred Date
                    </label>
                    <div className="relative">
                      <button
                        type="button"
                        onClick={openDatePicker}
                        className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-auto text-text-muted hover:text-accent-terracotta transition-colors"
                      >
                        <Calendar className="w-5 h-5" />
                      </button>
                      <input
                        id="drawer-date"
                        type="date"
                        name={preferredDateField.name}
                        onBlur={preferredDateField.onBlur}
                        onChange={preferredDateField.onChange}
                        ref={(element) => {
                          preferredDateField.ref(element);
                          if (dateInputRef) {
                            (dateInputRef as React.MutableRefObject<HTMLInputElement | null>).current = element;
                          }
                        }}
                        min={getTodayString()}
                        className="w-full pl-12 pr-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary min-h-[44px]"
                      />
                    </div>
                    {errors.preferredDate && <p className="text-red-500 text-sm mt-2">{errors.preferredDate.message}</p>}
                  </div>

                  <div>
                    <label htmlFor="drawer-time" className="block font-semibold mb-2 text-text-primary">
                      Preferred Time
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                        <Clock className="w-5 h-5 text-text-muted" />
                      </div>
                      <input
                        id="drawer-time"
                        type="time"
                        {...register('preferredTime')}
                        className="w-full pl-12 pr-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary min-h-[44px]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="drawer-notes" className="block font-semibold mb-2 text-text-primary">
                    Additional Notes
                  </label>
                  <textarea
                    id="drawer-notes"
                    rows={4}
                    {...register('notes')}
                    className="w-full px-4 py-3 bg-bg-secondary border border-border-subtle rounded-lg focus:outline-none focus:ring-2 focus:ring-accent-terracotta focus:border-accent-terracotta text-text-primary placeholder-text-muted"
                    placeholder="Tell us more about the property or your needs..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-accent-terracotta text-white py-4 rounded-lg font-bold hover:bg-accent-terracotta-hover transition disabled:opacity-50 disabled:cursor-not-allowed shadow-glow-terracotta-soft min-h-[44px] text-lg"
                >
                  {isSubmitting ? 'Submitting...' : 'Submit Inspection Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}

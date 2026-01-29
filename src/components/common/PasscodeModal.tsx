import { useState, useRef, useEffect } from 'react';
import { XMarkIcon } from './Icons';

interface PasscodeModalProps {
  mode: 'verify' | 'setup';
  onSuccess: () => void;
  onCancel: () => void;
  onVerify?: (passcode: string) => Promise<boolean>;
  onSetup?: (passcode: string) => Promise<void>;
}

export default function PasscodeModal({
  mode,
  onSuccess,
  onCancel,
  onVerify,
  onSetup,
}: PasscodeModalProps) {
  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [step, setStep] = useState<'enter' | 'confirm'>('enter');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, [step]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      if (mode === 'verify') {
        if (onVerify) {
          const result = await onVerify(passcode);
          if (result) {
            onSuccess();
          } else {
            setError('Incorrect passcode');
            setPasscode('');
          }
        }
      } else {
        // Setup mode
        if (step === 'enter') {
          if (passcode.length < 4) {
            setError('Passcode must be at least 4 digits');
            return;
          }
          setStep('confirm');
          setConfirmPasscode('');
        } else {
          if (passcode !== confirmPasscode) {
            setError('Passcodes do not match');
            setConfirmPasscode('');
            return;
          }
          if (onSetup) {
            await onSetup(passcode);
            onSuccess();
          }
        }
      }
    } catch (err) {
      setError('An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (value: string) => {
    // Only allow digits
    const digits = value.replace(/\D/g, '');
    if (step === 'confirm') {
      setConfirmPasscode(digits);
    } else {
      setPasscode(digits);
    }
    setError('');
  };

  const currentValue = step === 'confirm' ? confirmPasscode : passcode;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onCancel} />

      <div className="relative bg-white rounded-2xl w-full max-w-sm mx-4 shadow-xl">
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-full"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>

        <form onSubmit={handleSubmit} className="p-6">
          <h2 className="text-xl font-semibold text-center mb-2">
            {mode === 'verify'
              ? 'Enter Passcode'
              : step === 'enter'
              ? 'Set Passcode'
              : 'Confirm Passcode'}
          </h2>

          <p className="text-sm text-gray-500 text-center mb-6">
            {mode === 'verify'
              ? 'Enter your passcode to unlock'
              : step === 'enter'
              ? 'Choose a passcode to protect your notes'
              : 'Enter your passcode again to confirm'}
          </p>

          {/* Passcode dots display */}
          <div className="flex justify-center gap-4 mb-6">
            {[0, 1, 2, 3].map((index) => (
              <div
                key={index}
                className={`w-4 h-4 rounded-full border-2 transition-all ${
                  currentValue.length > index
                    ? 'bg-noodle-500 border-noodle-500'
                    : 'border-gray-300'
                }`}
              />
            ))}
          </div>

          {/* Hidden input for actual typing */}
          <input
            ref={inputRef}
            type="tel"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={8}
            value={currentValue}
            onChange={(e) => handleInputChange(e.target.value)}
            className="sr-only"
            autoComplete="off"
          />

          {/* Visible input display */}
          <button
            type="button"
            onClick={() => inputRef.current?.focus()}
            className="w-full p-4 text-center text-2xl tracking-widest bg-gray-50 rounded-lg border-2 border-transparent focus-within:border-noodle-500 mb-4"
          >
            {currentValue.replace(/./g, '•') || (
              <span className="text-gray-400">••••</span>
            )}
          </button>

          {error && (
            <p className="text-sm text-red-500 text-center mb-4">{error}</p>
          )}

          <button
            type="submit"
            disabled={currentValue.length < 4 || isLoading}
            className="w-full py-3 bg-noodle-500 text-white rounded-lg font-medium hover:bg-noodle-600 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading
              ? 'Please wait...'
              : mode === 'verify'
              ? 'Unlock'
              : step === 'enter'
              ? 'Continue'
              : 'Set Passcode'}
          </button>

          {mode === 'setup' && step === 'confirm' && (
            <button
              type="button"
              onClick={() => {
                setStep('enter');
                setPasscode('');
                setConfirmPasscode('');
                setError('');
              }}
              className="w-full py-3 text-gray-500 font-medium mt-2"
            >
              Go back
            </button>
          )}
        </form>
      </div>
    </div>
  );
}

'use client';

import React from 'react';
import { AuthForm } from '@/components/auth/auth-form';

export default function RegisterPage() {
  return (
    <div className="py-16 sm:py-24 px-4">
      <div className="mx-auto max-w-md rounded-xl border border-border bg-surface p-6 sm:p-8">
        <AuthForm initialMode="register" redirectTo="/account" />
      </div>
    </div>
  );
}

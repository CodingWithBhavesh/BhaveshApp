import React from 'react';

export default function Alert({ alert, dismiss }) {
  if (!alert) return null;
  return <div className={'alert alert-' + (alert.type === 'error' ? 'danger' : 'success') + ' alert-dismissible'}
    role="status">
    {alert.message}
    <button type="button" className="btn-close" aria-label="Dismiss message" onClick={dismiss} />
  </div>;
}

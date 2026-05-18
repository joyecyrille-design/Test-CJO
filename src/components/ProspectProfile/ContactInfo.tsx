import React from 'react';
import { Prospect } from '../../types';
import { Mail, Phone, Linkedin } from 'lucide-react';

interface ContactInfoProps {
  prospect: Prospect;
}

const channelIcons: Record<string, React.ReactNode> = {
  email: <Mail size={16} />,
  phone: <Phone size={16} />,
  linkedin: <Linkedin size={16} />,
  whatsapp: <span className="text-sm">💬</span>,
};

export default function ContactInfo({ prospect }: ContactInfoProps) {
  return (
    <div className="bg-navy-800 border border-navy-600 rounded-lg p-6">
      <h2 className="text-lg font-serif font-semibold text-gold mb-4">Contact Information</h2>

      <div className="space-y-4">
        {prospect.contact.email && (
          <div className="flex items-center gap-3">
            <Mail size={18} className="text-slate-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Email</p>
              <a
                href={`mailto:${prospect.contact.email}`}
                className="text-accent hover:text-gold"
              >
                {prospect.contact.email}
              </a>
            </div>
          </div>
        )}

        {prospect.contact.phoneMobile && (
          <div className="flex items-center gap-3">
            <Phone size={18} className="text-slate-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Mobile</p>
              <a href={`tel:${prospect.contact.phoneMobile}`} className="text-accent hover:text-gold">
                {prospect.contact.phoneMobile}
              </a>
            </div>
          </div>
        )}

        {prospect.contact.phoneOffice && (
          <div className="flex items-center gap-3">
            <Phone size={18} className="text-slate-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">Office</p>
              <a href={`tel:${prospect.contact.phoneOffice}`} className="text-accent hover:text-gold">
                {prospect.contact.phoneOffice}
              </a>
            </div>
          </div>
        )}

        {prospect.contact.linkedinUrl && (
          <div className="flex items-center gap-3">
            <Linkedin size={18} className="text-slate-400 flex-shrink-0" />
            <div>
              <p className="text-xs text-slate-400 uppercase tracking-wide">LinkedIn</p>
              <a
                href={prospect.contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent hover:text-gold"
              >
                View Profile
              </a>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-navy-600">
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Preferred Channel</p>
          <div className="flex items-center gap-2">
            {channelIcons[prospect.contact.preferredChannel]}
            <span className="capitalize text-slate-300">
              {prospect.contact.preferredChannel.replace('_', ' ')}
            </span>
          </div>
        </div>

        <div>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-2">Best Time to Reach</p>
          <span className="capitalize text-slate-300">
            {prospect.contact.bestTimeToContact.replace('_', ' ')}
          </span>
        </div>
      </div>
    </div>
  );
}

import React, { useState, useRef } from 'react';
import { CompanySettings } from '../types';
import { Save, Upload, Trash2, HelpCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface CompanySettingsFormProps {
  settings: CompanySettings;
  onSave: (updated: CompanySettings) => void;
}

export default function CompanySettingsForm({ settings, onSave }: CompanySettingsFormProps) {
  const [formData, setFormData] = useState<CompanySettings>(settings);
  const [notification, setNotification] = useState<string | null>(null);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const signatureInputRef = useRef<HTMLInputElement>(null);
  const sealInputRef = useRef<HTMLInputElement>(null);

  const [dragOverField, setDragOverField] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: keyof CompanySettings) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file, fieldName);
    }
  };

  const processFile = (file: File, fieldName: keyof CompanySettings) => {
    if (!file.type.startsWith('image/')) {
      alert('Please upload an image file (PNG, JPG, SVG).');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setFormData((prev) => ({ ...prev, [fieldName]: event.target?.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent, field: string) => {
    e.preventDefault();
    setDragOverField(field);
  };

  const handleDragLeave = () => {
    setDragOverField(null);
  };

  const handleDrop = (e: React.DragEvent, fieldName: keyof CompanySettings) => {
    e.preventDefault();
    setDragOverField(null);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file, fieldName);
    }
  };

  const handleRemoveImage = (fieldName: keyof CompanySettings) => {
    setFormData((prev) => ({ ...prev, [fieldName]: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    setNotification('Settings saved successfully!');
    setTimeout(() => setNotification(null), 3000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      {/* Heading */}
      <div className="border-b border-charcoal-100 pb-6">
        <h1 className="font-serif text-3xl text-charcoal-900 tracking-tight">Company Settings</h1>
        <p className="text-charcoal-500 text-sm mt-1">
          Configure corporate identifiers, official imagery, default terms, and authorized signatures.
        </p>
      </div>

      {notification && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm p-4 rounded-lg shadow-xs"
        >
          {notification}
        </motion.div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Core Profile Information */}
        <div className="bg-white border border-charcoal-100 rounded-xl p-6 shadow-xs space-y-6">
          <h2 className="font-serif text-lg text-charcoal-900 border-b border-charcoal-50 pb-2">Corporate Profile</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Company Name</label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
                placeholder="SVS Interiors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">GSTIN Number</label>
              <input
                type="text"
                name="gstNumber"
                value={formData.gstNumber}
                onChange={handleChange}
                className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
                placeholder="29AAAAA1111A1Z1"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Contact Phone</label>
              <input
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                required
                className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
                placeholder="+91 98765 43210"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Corporate Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
                placeholder="contact@svsinteriors.in"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Website URL</label>
              <input
                type="text"
                name="website"
                value={formData.website}
                onChange={handleChange}
                className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
                placeholder="www.svsinteriors.in"
              />
            </div>

            <div className="flex flex-col gap-1.5 md:col-span-2">
              <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Corporate Office Address</label>
              <textarea
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                rows={3}
                className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors resize-none"
                placeholder="SVS Tower, Bangalore"
              />
            </div>
          </div>
        </div>

        {/* Media Assets (Uploads) */}
        <div className="bg-white border border-charcoal-100 rounded-xl p-6 shadow-xs space-y-6">
          <h2 className="font-serif text-lg text-charcoal-900 border-b border-charcoal-50 pb-2">Official Assets</h2>
          <p className="text-xs text-charcoal-400 -mt-2">
            Upload custom company assets for PDFs. Handled entirely locally in your browser cache via secure Base64.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Logo Upload */}
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Company Logo</span>
              <div 
                onDragOver={(e) => handleDragOver(e, 'logoUrl')}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, 'logoUrl')}
                onClick={() => logoInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all min-h-[160px] text-center ${
                  dragOverField === 'logoUrl' ? 'border-gold-500 bg-gold-50/50' : 'border-charcoal-200 hover:border-gold-500 bg-charcoal-50/30'
                }`}
              >
                <input
                  type="file"
                  ref={logoInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'logoUrl')}
                />
                
                {formData.logoUrl ? (
                  <div className="relative group w-full h-full flex items-center justify-center">
                    <img src={formData.logoUrl} alt="Logo Preview" className="max-h-24 object-contain rounded-lg" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage('logoUrl');
                      }}
                      className="absolute -top-2 -right-2 bg-red-100 text-red-700 hover:bg-red-200 p-1.5 rounded-full shadow-xs transition-colors"
                      title="Remove image"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Upload size={22} className="text-charcoal-400 mx-auto" />
                    <p className="text-xs text-charcoal-600 font-medium">Drag Logo or Click</p>
                    <p className="text-[10px] text-charcoal-400">PNG, JPG or SVG formats</p>
                  </div>
                )}
              </div>
            </div>

            {/* Signature Upload */}
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Authorized Signature</span>
              <div 
                onDragOver={(e) => handleDragOver(e, 'authorizedSignatureUrl')}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, 'authorizedSignatureUrl')}
                onClick={() => signatureInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all min-h-[160px] text-center ${
                  dragOverField === 'authorizedSignatureUrl' ? 'border-gold-500 bg-gold-50/50' : 'border-charcoal-200 hover:border-gold-500 bg-charcoal-50/30'
                }`}
              >
                <input
                  type="file"
                  ref={signatureInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'authorizedSignatureUrl')}
                />
                
                {formData.authorizedSignatureUrl ? (
                  <div className="relative group w-full h-full flex items-center justify-center">
                    <img src={formData.authorizedSignatureUrl} alt="Signature Preview" className="max-h-24 object-contain rounded-lg" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage('authorizedSignatureUrl');
                      }}
                      className="absolute -top-2 -right-2 bg-red-100 text-red-700 hover:bg-red-200 p-1.5 rounded-full shadow-xs transition-colors"
                      title="Remove image"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Upload size={22} className="text-charcoal-400 mx-auto" />
                    <p className="text-xs text-charcoal-600 font-medium">Drag Sign or Click</p>
                    <p className="text-[10px] text-charcoal-400">Prefer transparent PNG</p>
                  </div>
                )}
              </div>
            </div>

            {/* Company Seal Upload */}
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Company Seal / Stamp</span>
              <div 
                onDragOver={(e) => handleDragOver(e, 'companySealUrl')}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, 'companySealUrl')}
                onClick={() => sealInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all min-h-[160px] text-center ${
                  dragOverField === 'companySealUrl' ? 'border-gold-500 bg-gold-50/50' : 'border-charcoal-200 hover:border-gold-500 bg-charcoal-50/30'
                }`}
              >
                <input
                  type="file"
                  ref={sealInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'companySealUrl')}
                />
                
                {formData.companySealUrl ? (
                  <div className="relative group w-full h-full flex items-center justify-center">
                    <img src={formData.companySealUrl} alt="Seal Preview" className="max-h-24 object-contain rounded-lg" />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveImage('companySealUrl');
                      }}
                      className="absolute -top-2 -right-2 bg-red-100 text-red-700 hover:bg-red-200 p-1.5 rounded-full shadow-xs transition-colors"
                      title="Remove image"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <Upload size={22} className="text-charcoal-400 mx-auto" />
                    <p className="text-xs text-charcoal-600 font-medium">Drag Seal or Click</p>
                    <p className="text-[10px] text-charcoal-400">Prefer round transparent PNG</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* T&C and Footer */}
        <div className="bg-white border border-charcoal-100 rounded-xl p-6 shadow-xs space-y-6">
          <h2 className="font-serif text-lg text-charcoal-900 border-b border-charcoal-50 pb-2">Terms &amp; Declarations</h2>
          
          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Default Terms &amp; Conditions (one per line)</label>
            <textarea
              name="termsAndConditions"
              value={formData.termsAndConditions}
              onChange={handleChange}
              rows={6}
              className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
              placeholder="1. Payment 50% advance..."
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs uppercase tracking-wider text-charcoal-500 font-semibold font-sans">Invoice Footer Greeting</label>
            <input
              type="text"
              name="footerText"
              value={formData.footerText}
              onChange={handleChange}
              className="border border-charcoal-200 focus:border-gold-500 rounded-lg px-4 py-2.5 text-sm outline-hidden font-sans transition-colors"
              placeholder="Thank you for choosing SVS Interiors to build your dream home!"
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-end">
          <button
            id="btn-save-settings"
            type="submit"
            className="flex items-center gap-2 bg-charcoal-900 hover:bg-gold-600 text-white font-sans text-xs uppercase tracking-wider px-6 py-3.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
          >
            <Save size={15} />
            Save Configuration
          </button>
        </div>
      </form>
    </div>
  );
}

export type EnquiryKind = 'repair' | 'surplus';

export const repairExample = 'For example: my cordless drill won’t start, even with a charged battery.';
export const surplusExample = 'For example: working office laptops or spare tools from an upgrade.';

export const equipmentEmailLabel = (kind?: EnquiryKind | null) => kind === 'surplus'
  ? 'Send an equipment list' : 'Email the details';

export const equipmentNextStep = (kind?: EnquiryKind | null) => kind === 'surplus'
  ? 'I’ll check if the working equipment has a direct use, or suggest how you could reuse it yourself. We agree the terms before handover. I don’t accept waste.'
  : kind === 'repair'
    ? 'I’ll review the fault and tell you whether it needs a bench assessment, what that would cost and when I can take it on. You decide whether to go ahead.'
    : 'I’ll review what you need and reply with a practical next step and any costs. You can decide from there.';

export const equipmentPreferences: Record<string, string> = {
  discuss: 'Discuss the options', sell: 'Sell the equipment',
  return: 'Keep and repurpose it',
  nocharge: 'Offer working equipment for direct reuse'
};

export const equipmentDataOptions: Record<string, string> = {

  retained: 'We will retain the drives', cleared: 'Already sanitised',
  none: 'No data storage', advice: 'Help choosing the right route'
};

export const equipmentSubject = (kind?: EnquiryKind | null) => kind === 'surplus'
  ? 'Working equipment reuse enquiry' : kind === 'repair' ? 'Tool or device repair enquiry' : 'Equipment enquiry';

export const equipmentIntroduction = (kind?: EnquiryKind | null) => kind === 'surplus'
  ? 'Hi Jake, I’d like to discuss working equipment I could reuse or offer for direct reuse.'
  : kind === 'repair' ? 'Hi Jake, I’d like to enquire about a tool or device repair.'
    : 'Hi Jake, I’d like to ask about a repair or working equipment for reuse.';

export const repeatEquipmentMessage = (kind?: EnquiryKind | null) => kind === 'surplus'
  ? 'There may be more equipment batches in future.'
  : kind === 'repair' ? 'There may be more repairs in future.' : 'I may have regular enquiries.';

// Email gives a useful outline; WhatsApp keeps the first message short for photos.
export function directEquipmentMessage(kind: EnquiryKind | null | undefined, channel: 'email' | 'whatsapp', recurring = false) {
  const introduction = [equipmentIntroduction(kind), ...(recurring ? [repeatEquipmentMessage(kind)] : [])].join(' ');
  if (channel === 'whatsapp' || !kind) {
    return introduction + (kind === 'surplus' ? ' I can send an equipment list or photos.' : ' I can send photos and details.');
  }
  const prompts = kind === 'surplus'
    ? ['Equipment and quantities:', 'Condition, if known:', 'Town or area:', 'Expected availability or refresh date:', 'Any storage that you will retain or have cleared before handover:', 'Preferred outcome for the equipment:']
    : ['Make and model:', 'Fault or symptoms:', 'Town or area:', 'When I need it back, if relevant:'];
  return [introduction, '', ...prompts, '', kind === 'surplus' ? 'I can attach an existing equipment list or photos.' : 'I can attach photos.'].join('\n');
}

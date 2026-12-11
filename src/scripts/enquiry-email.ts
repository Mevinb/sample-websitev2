/** Prepare an email the visitor can review and send from their own account. */
function emailLinks(recipient: string, subject: string, body: string) {
  const gmail = new URL('https://mail.google.com/mail/');
  gmail.search = new URLSearchParams({ view: 'cm', fs: '1', to: recipient, su: subject, body }).toString();
  const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  // Chrome on Android converts this opaque intent URI back to the mailto data for Gmail.
  const androidGmail = `intent:${mailto.slice('mailto:'.length)}#Intent;scheme=mailto;action=android.intent.action.SENDTO;package=com.google.android.gm;end`;
  return { gmail: gmail.href, mailto, androidGmail };
}

export function prepareConsultingEmail(form: HTMLFormElement, recipient: string, fee: string) {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? '').trim();
  const selectedLabel = (name: string) =>
    form.querySelector<HTMLSelectElement>(`select[name="${name}"]`)?.selectedOptions[0]?.textContent?.trim() ?? value(name);

  const subject = `Business consultation request: ${value('company') || value('name')}`;
  const body = [
    'Hello Prime Axis Solutions,',
    '',
    'I would like to request a business consultation.',
    '',
    `Full Name: ${value('name')}`,
    `Phone / WhatsApp: ${value('phone')}`,
    `Email: ${value('email')}`,
    `Company / Venture: ${value('company') || 'Not provided'}`,
    `Location: ${value('location')}`,
    `Service Required: ${selectedLabel('service')}`,
    `Estimated Project Outlay: ${selectedLabel('outlay')}`,
    `Consultation Fee: ${fee}`,
    '',
    'Project Summary:',
    value('summary') || 'Not provided',
    '',
    'Please let me know the next steps and available consultation times.',
    '',
    'Thank you,',
    value('name'),
  ].join('\r\n');

  return emailLinks(recipient, subject, body);
}

export function prepareContactEmail(form: HTMLFormElement, recipient: string) {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? '').trim();
  const type = form.querySelector<HTMLInputElement>('input[name="type"]:checked');
  const typeLabel = type?.closest('label')?.querySelector('span')?.textContent?.trim() ?? value('type');
  const subject = `Website inquiry: ${typeLabel}`;
  const body = [
    'Hello Prime Axis Solutions,',
    '',
    'I would like to get in touch.',
    '',
    `Inquiry Type: ${typeLabel}`,
    `Full Name: ${value('name')}`,
    `Phone / WhatsApp: ${value('phone')}`,
    `Email: ${value('email')}`,
    `City / Location: ${value('city') || 'Not provided'}`,
    '',
    'Message:',
    value('message'),
    '',
    'Thank you,',
    value('name'),
  ].join('\r\n');
  return emailLinks(recipient, subject, body);
}

export function prepareAcademyEmail(form: HTMLFormElement, recipient: string, webinarFee: string, programmeFee: string, standaloneWebinar = false) {
  const data = new FormData(form);
  const value = (name: string) => String(data.get(name) ?? '').trim();
  const programme = !standaloneWebinar && value('type') === 'programme';
  const type = form.querySelector<HTMLInputElement>('input[name="type"]:checked');
  const typeLabel = standaloneWebinar
    ? 'Introductory Business Webinar'
    : type?.closest('label')?.querySelector('span')?.textContent?.trim() ?? value('type');
  const fee = programme ? programmeFee : webinarFee;
  const subject = `${programme ? 'Business Academy programme' : 'Introductory webinar'} inquiry: ${value('name')}`;
  const body = [
    'Hello Prime Axis Solutions,',
    '',
    `I would like to enquire about the ${programme ? '30-session Business Academy programme' : 'introductory business webinar'}.`,
    '',
    `Enquiry Type: ${typeLabel}`,
    `Listed Fee: ${fee}${programme ? ' for the programme' : ' per participant'}`,
    `Full Name: ${value('name')}`,
    `Phone / WhatsApp: ${value('phone')}`,
    `Email: ${value('email')}`,
    `City / Location: ${value('city') || 'Not provided'}`,
    ...(programme ? [`Bajaj Finserv EMI assistance requested: ${data.has('emi') ? 'Yes' : 'No'}`] : []),
    '',
    'Business Idea / Current Venture:',
    value('venture') || 'Not provided',
    '',
    'Please contact me about upcoming dates and next steps. I understand that registration and payment will be arranged directly with your team after this enquiry.',
    '',
    'Thank you,',
    value('name'),
  ].join('\r\n');
  return emailLinks(recipient, subject, body);
}

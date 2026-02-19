import { ContactList } from "./ContactList";

export default function ContactsPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <h1 className="text-2xl font-bold">Contacts</h1>
      <ContactList />
    </div>
  );
}

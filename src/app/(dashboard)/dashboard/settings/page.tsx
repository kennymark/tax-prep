import { SettingsList } from "./SettingsList";

export default function SettingsPage() {
  return (
    <div className="p-6 md:p-8 space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Your business details — used on invoices and PDF exports
        </p>
      </div>
      <SettingsList />
    </div>
  );
}

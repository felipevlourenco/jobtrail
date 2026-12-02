import { CreateApplicationSchema, type CreateApplication } from '@jobtrail/schemas';
import { Button, TextField } from '@jobtrail/ui';
import { useState } from 'react';
import './ApplicationForm.css';

// The form collects these fields; stage defaults in the schema.
// Typed against the schema, so renaming a field there breaks this line.
const fields = ['company', 'role'] as const satisfies (keyof CreateApplication)[];
export type NewApplication = Pick<CreateApplication, (typeof fields)[number]>;

type Errors = Partial<Record<keyof CreateApplication, string>>;

function ApplicationForm({
    onSubmit,
}: {
    onSubmit: (application: NewApplication) => void;
}) {
    const [formKey, setFormKey] = useState(0);
    const [errors, setErrors] = useState<Errors>({});

    const handleAction = (formData: FormData) => {
        const result = CreateApplicationSchema.safeParse(
            Object.fromEntries(formData),
        );

        if (!result.success) {
            const next: Errors = {};
            for (const issue of result.error.issues) {
                next[issue.path[0] as keyof CreateApplication] ??= issue.message;
            }
            setErrors(next);
            return;
        }

        onSubmit({ company: result.data.company, role: result.data.role });
        setErrors({});
        setFormKey((key) => key + 1);
    };

    return (
        <form action={handleAction} key={formKey}>
            <div className="form-container">
                {fields.map((field) => (
                    <TextField
                        key={field}
                        name={field}
                        placeholder={field}
                        error={errors[field]}
                    />
                ))}
                <Button type="submit">Submit</Button>
            </div>
        </form>
    );
}

export default ApplicationForm;

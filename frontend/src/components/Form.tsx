import type { ComponentProps, FormEvent } from "react";

interface FormProps extends Omit<ComponentProps<"form">, "onSubmit"> {
  /** Called with the form's values; the native submit (page reload) is prevented. */
  onSubmit: (data: FormData) => void;
}

export default function Form({ onSubmit, ...props }: FormProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit(new FormData(event.currentTarget));
  }

  return <form onSubmit={handleSubmit} {...props} />;
}
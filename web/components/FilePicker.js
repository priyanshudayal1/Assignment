/** A file input that looks like whatever is put inside it. */
export default function FilePicker({ onFile, disabled, className, children }) {
  return (
    <label className={`has-focus-visible:outline-2 has-focus-visible:outline-offset-2 ${className}`}>
      {children}
      <input
        type="file"
        accept=".txt,.md"
        disabled={disabled}
        className="sr-only"
        onChange={(event) => {
          onFile(event.target.files[0]);
          event.target.value = ""; // so the same file can be chosen again
        }}
      />
    </label>
  );
}

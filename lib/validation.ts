// Practical email check: allows dots/plus in the local part and multi-level
// domains (name.surname@nsut.ac.in). The old /^\w+@\w+\.\w+$/ rejected both.
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

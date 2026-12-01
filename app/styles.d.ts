// global.d.ts

declare module '*.css' {
  // If you are using CSS Modules (e.g., import styles from './MyComponent.module.css')
  // export default Record<string, string>;

  // If you are using simple global CSS imports (e.g., import './globals.css')
  // We just declare the module to exist.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const content: any;
  export default content;
}
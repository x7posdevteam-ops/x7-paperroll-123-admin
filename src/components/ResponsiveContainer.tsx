// import { type ReactNode } from 'react';
import { useState, useEffect, type ReactNode } from 'react';
import '../index.css';

export default function ResponsiveContainer({ children }: { children: ReactNode }) {
  const [width, setWidth] = useState(window.innerWidth);

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  let containerWidth: string = '100%';
  if (width >= 1200) {
    containerWidth = '90%'; // Desktop
  } else if (width >= 768) {
    containerWidth = '95%'; // Tablet
  }

  return (
    <div
      className="responsive-container"
      style={{
        // display: 'flex',
        width: containerWidth,
        // height: "100vh",
        margin: '0 auto',
        padding: 4,
        // backgroundColor: '#f1ece4',
        // minHeight: '320px',
        // flex: 1,
      }}
      // aria-hidden="true"
    >
      {children}
    </div>
  );
}
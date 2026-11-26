import { Link } from 'react-router-dom';
import Icon from '../components/ui/Icon';

export default function ComingSoonPage({ title }: { title: string }) {
  return (
    <main className="relative pt-16 bg-surface min-h-screen flex items-center justify-center px-8">
      <div className="max-w-md text-center flex flex-col items-center gap-space-md py-space-xl">
        <div className="w-14 h-14 rounded-2xl bg-primary-fixed/50 text-primary-container flex items-center justify-center">
          <Icon name="construction" className="text-[30px]" />
        </div>
        <h1 className="font-headline-md text-headline-md text-on-surface">{title}</h1>
        <p className="font-body-md text-body-md text-on-surface-variant">
          Bu bo‘lim uchun dizayn hali tayyor emas. Stitch’da ekran chizilgach shu yerga ulanadi.
        </p>
        <Link
          to="/admin"
          className="px-5 py-2.5 rounded-xl bg-primary-container text-on-primary font-label-md text-label-md font-semibold hover:bg-primary transition-colors"
        >
          Boshqaruv paneliga qaytish
        </Link>
      </div>
    </main>
  );
}

import StudioCollection from '@/app/components/StudioCollection';
import PageHeader from '@/app/components/ui/PageHeader';
export const metadata = { title: 'Creative experiments', description: 'Small builds, visual studies and ideas in progress.' };
export default function Page() { return <main className="pb-24"><PageHeader title='Creative experiments' description='Small builds, visual studies and ideas in progress.'/><section className="container-page"><StudioCollection kind='experiment'/></section></main>; }

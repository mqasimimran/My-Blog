import StudioCollection from '@/app/components/StudioCollection';
import PageHeader from '@/app/components/ui/PageHeader';
export const metadata = { title: 'On my desk', description: 'What I am building, learning, reading and exploring right now.' };
export default function Page() { return <main className="pb-24"><PageHeader title='On my desk' description='What I am building, learning, reading and exploring right now.'/><section className="container-page"><StudioCollection kind='desk'/></section></main>; }

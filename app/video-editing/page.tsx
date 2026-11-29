import StudioCollection from '@/app/components/StudioCollection';
import PageHeader from '@/app/components/ui/PageHeader';
export const metadata = { title: 'Video editing', description: 'Edits, short films and social videos. Choose a project to watch it here.' };
export default function Page() { return <main className="pb-24"><PageHeader title='Video editing' description='Edits, short films and social videos. Choose a project to watch it here.'/><section className="container-page"><StudioCollection kind='video'/></section></main>; }

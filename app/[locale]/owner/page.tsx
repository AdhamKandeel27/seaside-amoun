import { redirect } from 'next/navigation';

export default function OwnerIndexPage({ params }: { params: { locale: string } }) {
  redirect(`/${params.locale}/owner/orders`);
}

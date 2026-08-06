import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Seed Admin
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@difpropertycare.rw';
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123';
  const adminName = process.env.ADMIN_NAME || 'Admin User';
  const hashedPassword = await bcrypt.hash(adminPassword, 10);

  await prisma.admin.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      password: hashedPassword,
      name: adminName,
    },
  });

  console.log('Seeded admin user');

  // Seed Packages
  const packages = [
    {
      name: 'Basic',
      price: 40,
      description: 'Perfect for property owners who need regular monitoring',
      features: ['Monthly inspections', 'Photo/video updates', 'Property monitoring'],
      order: 1,
    },
    {
      name: 'Standard',
      price: 80,
      description: 'Includes monitoring and maintenance coordination',
      features: ['Monthly inspections', 'Photo/video updates', 'Property monitoring', 'Maintenance coordination', 'Admin support'],
      order: 2,
    },
    {
      name: 'Premium',
      price: 120,
      description: 'Full property management with tenant services',
      features: ['Monthly inspections', 'Photo/video updates', 'Property monitoring', 'Maintenance coordination', 'Admin support', 'Tenant services', 'Emergency support'],
      order: 3,
    },
  ];

  for (const pkg of packages) {
    await prisma.package.upsert({
      where: { name: pkg.name },
      update: {},
      create: pkg,
    });
  }

  console.log('Seeded packages');

  // Seed Services
  const services = [
    {
      title: 'Property Monitoring',
      slug: 'property-monitoring',
      summary: 'Regular inspections and monitoring to keep your property in top condition',
      details: [
        'Monthly on-site inspections',
        'Photo and video documentation',
        'Security checks',
        'Utility monitoring',
        'Weather damage assessment',
      ],
      icon: 'home',
      order: 1,
    },
    {
      title: 'Property Maintenance',
      slug: 'property-maintenance',
      summary: 'Comprehensive maintenance services to protect your investment',
      details: [
        'Coordination with local contractors',
        'Preventive maintenance scheduling',
        'Emergency repairs',
        'Quality control inspections',
        'Cost tracking and reporting',
      ],
      icon: 'tools',
      order: 2,
    },
    {
      title: 'Rental Management',
      slug: 'rental-management',
      summary: 'Full rental management services for tenant placement and retention',
      details: [
        'Tenant screening and placement',
        'Rent collection',
        'Lease agreement management',
        'Tenant relations',
        'Move-in/move-out inspections',
      ],
      icon: 'key',
      order: 3,
    },
    {
      title: 'Administrative Support',
      slug: 'administrative-support',
      summary: 'Professional administrative services to handle paperwork and logistics',
      details: [
        'Document management',
        'Financial reporting',
        'Tax and legal compliance',
        'Communication coordination',
        'Bill payment services',
      ],
      icon: 'file',
      order: 4,
    },
  ];

  for (const service of services) {
    await prisma.service.upsert({
      where: { slug: service.slug },
      update: {},
      create: service,
    });
  }

  console.log('Seeded services');

  // Seed Testimonials
  const testimonials = [
    {
      clientName: 'John Kabera',
      country: 'USA',
      propertyType: 'Apartment',
      review: 'D-i-F Property Care has been amazing. I live in the US and they take care of my property in Kigali perfectly.',
      rating: 5,
      isFeatured: true,
    },
    {
      clientName: 'Marie Uwimana',
      country: 'Belgium',
      propertyType: 'House',
      review: 'Professional, reliable, and transparent. I recommend them to all my friends.',
      rating: 5,
      isFeatured: true,
    },
    {
      clientName: 'Peter Nkurunziza',
      country: 'Canada',
      propertyType: 'Commercial',
      review: 'Their maintenance coordination saved me so much time and money.',
      rating: 4,
      isFeatured: false,
    },
  ];

  for (const testimonial of testimonials) {
    await prisma.testimonial.upsert({
      where: { id: testimonial.clientName.replace(/\s/g, '-').toLowerCase() },
      update: {},
      create: testimonial,
    });
  }

  console.log('Seeded testimonials');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });

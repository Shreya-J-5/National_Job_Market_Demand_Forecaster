"""
Management command to seed the database with Gujarat employment data.
"""
from django.core.management.base import BaseCommand
from jobs.models import State, District, Industry, Skill
from government.models import EmploymentStatistic, GovernmentAnnouncement
from accounts.models import User
import numpy as np


class Command(BaseCommand):
    help = 'Seed the database with initial Gujarat employment data'

    def handle(self, *args, **kwargs):
        self.stdout.write('Seeding database...')

        # Create Gujarat State
        gujarat, _ = State.objects.get_or_create(name='Gujarat', defaults={'code': 'GJ'})
        self.stdout.write(f'  ✓ State: {gujarat.name}')

        # Create Districts
        districts_data = [
            'Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar',
            'Bhavnagar', 'Jamnagar', 'Junagadh', 'Anand', 'Kutch',
            'Mehsana', 'Bharuch', 'Valsad', 'Navsari', 'Patan',
            'Banaskantha', 'Sabarkantha', 'Kheda', 'Panchmahals', 'Dahod',
            'Narmada', 'Tapi', 'Dang', 'Aravalli', 'Morbi',
            'Gir Somnath', 'Devbhumi Dwarka', 'Mahisagar', 'Chhota Udaipur', 'Botad',
            'Surendranagar', 'Porbandar',
        ]
        districts = {}
        for d_name in districts_data:
            dist, _ = District.objects.get_or_create(name=d_name, state=gujarat)
            districts[d_name] = dist
        self.stdout.write(f'  ✓ Districts: {len(districts)}')

        # Create Industries
        industries_data = [
            ('Information Technology', 'IT sector including software, services, and BPO', 'computer', 15.2, 45000),
            ('Manufacturing', 'Industrial manufacturing and production', 'factory', 6.8, 38000),
            ('Healthcare', 'Hospitals, clinics, and medical services', 'hospital', 9.2, 28000),
            ('Education', 'Schools, colleges, and training institutions', 'school', 4.5, 22000),
            ('Finance & Banking', 'Banks, insurance, and financial services', 'bank', 8.1, 25000),
            ('Agriculture', 'Farming, dairy, and agri-business', 'agriculture', 3.2, 55000),
            ('Construction', 'Building, infrastructure, and real estate', 'building', 7.5, 42000),
            ('Retail & E-Commerce', 'Retail stores and online commerce', 'shop', 11.3, 35000),
            ('Hospitality & Tourism', 'Hotels, restaurants, and tourism', 'hotel', 5.8, 18000),
            ('Pharmaceuticals', 'Drug manufacturing and medical research', 'pharmacy', 10.1, 18000),
            ('Textile & Apparel', 'Textile manufacturing and garments', 'textile', 5.5, 32000),
            ('Energy & Utilities', 'Power, oil, gas, and renewable energy', 'energy', 8.8, 15000),
            ('Telecommunications', 'Telecom services and infrastructure', 'phone', 7.2, 12000),
            ('Automotive', 'Vehicle manufacturing and auto parts', 'car', 6.5, 20000),
            ('Chemicals & Petrochemicals', 'Chemical processing and products', 'flask', 7.8, 14000),
        ]
        industries = {}
        for name, desc, icon, growth, jobs in industries_data:
            ind, _ = Industry.objects.get_or_create(
                name=name,
                defaults={'description': desc, 'icon': icon, 'growth_rate': growth, 'total_jobs': jobs}
            )
            industries[name] = ind
        self.stdout.write(f'  ✓ Industries: {len(industries)}')

        # Create Skills
        skills_data = [
            ('Python', 'Programming', 95, True), ('JavaScript', 'Programming', 92, True),
            ('React', 'Frontend', 90, True), ('Django', 'Backend', 85, True),
            ('Machine Learning', 'AI/ML', 93, True), ('Data Science', 'AI/ML', 91, True),
            ('AWS', 'Cloud', 88, True), ('Docker', 'DevOps', 82, True),
            ('SQL', 'Database', 87, True), ('Java', 'Programming', 80, False),
            ('HTML/CSS', 'Frontend', 75, False), ('Node.js', 'Backend', 78, True),
            ('Cybersecurity', 'Security', 89, True), ('Cloud Computing', 'Cloud', 90, True),
            ('DevOps', 'DevOps', 86, True), ('Artificial Intelligence', 'AI/ML', 94, True),
            ('Blockchain', 'Emerging', 70, True), ('IoT', 'Emerging', 72, True),
            ('AutoCAD', 'Engineering', 65, False), ('Six Sigma', 'Management', 60, False),
            ('Digital Marketing', 'Marketing', 78, True), ('Excel', 'Office', 70, False),
            ('Tally', 'Accounting', 68, False), ('SAP', 'ERP', 75, False),
            ('Quality Control', 'Manufacturing', 62, False), ('Supply Chain', 'Logistics', 71, True),
            ('Content Writing', 'Marketing', 66, False), ('Graphic Design', 'Design', 73, True),
            ('Project Management', 'Management', 77, True), ('Communication', 'Soft Skills', 80, False),
        ]
        for name, cat, score, trending in skills_data:
            Skill.objects.get_or_create(
                name=name, defaults={'category': cat, 'demand_score': score, 'is_trending': trending}
            )
        self.stdout.write(f'  ✓ Skills: {len(skills_data)}')

        # Create Employment Statistics (2020-2025)
        np.random.seed(42)
        stats_count = 0
        key_districts = ['Ahmedabad', 'Surat', 'Vadodara', 'Rajkot', 'Gandhinagar',
                         'Bhavnagar', 'Jamnagar', 'Kutch']
        key_industries = list(industries.values())[:8]

        for year in range(2020, 2026):
            for month in [1, 4, 7, 10]:  # Quarterly data
                for dist_name in key_districts:
                    dist = districts[dist_name]
                    base_workforce = np.random.randint(100000, 500000)
                    emp_rate = np.random.uniform(88, 97)
                    employed = int(base_workforce * emp_rate / 100)

                    for ind in key_industries[:4]:
                        EmploymentStatistic.objects.get_or_create(
                            state=gujarat, district=dist, year=year, month=month, industry=ind,
                            defaults={
                                'total_workforce': base_workforce,
                                'employed': employed,
                                'unemployed': base_workforce - employed,
                                'employment_rate': round(emp_rate, 2),
                                'unemployment_rate': round(100 - emp_rate, 2),
                                'avg_salary': np.random.randint(20000, 80000),
                                'median_salary': np.random.randint(18000, 60000),
                                'industry_employment': np.random.randint(5000, 50000),
                                'industry_growth': round(np.random.uniform(-2, 18), 2),
                            }
                        )
                        stats_count += 1
        self.stdout.write(f'  ✓ Employment Statistics: {stats_count}')

        # Create Announcements
        announcements = [
            ('Gujarat Employment Exchange Digital Portal Launch', 'The new digital employment exchange portal is now live for all citizens of Gujarat. Register today to access AI-powered career guidance and job matching services.', 'high'),
            ('Skill India Gujarat Initiative 2025', 'Free skill development programs available under Skill India Gujarat Initiative. Programs available in IT, Manufacturing, Healthcare, and more.', 'high'),
            ('GIFT City IT Jobs Fair 2025', 'Major IT companies hiring at GIFT City International Financial Tech City. Over 5,000 positions available across software development, data science, and cybersecurity.', 'medium'),
            ('Gujarat Industrial Policy 2025-30', 'New industrial policy announced with focus on green energy, EV manufacturing, and semiconductor industry. Expected to create 200,000 new jobs.', 'urgent'),
            ('Rural Employment Guarantee Scheme Update', 'Enhanced MGNREGA benefits for rural Gujarat. Digital payment system now operational across all 33 districts.', 'medium'),
        ]
        for title, content, priority in announcements:
            GovernmentAnnouncement.objects.get_or_create(
                title=title, defaults={'content': content, 'priority': priority}
            )
        self.stdout.write(f'  ✓ Announcements: {len(announcements)}')

        # Create admin superuser
        if not User.objects.filter(email='admin@njmdf.gov.in').exists():
            admin = User.objects.create_superuser(
                email='admin@njmdf.gov.in',
                username='admin',
                password='admin123',
                first_name='System',
                last_name='Administrator',
                role='admin',
            )
            self.stdout.write(f'  ✓ Admin user: admin@njmdf.gov.in / admin123')

        self.stdout.write(self.style.SUCCESS('\n✅ Database seeded successfully!'))

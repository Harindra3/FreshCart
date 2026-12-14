from decimal import Decimal
from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from products.models import Category, Product
from users.models import UserProfile
from vendor.models import Vendor
from orders.models import Order, OrderItem
from datetime import timedelta
from django.utils import timezone

CATEGORIES = ['Fruits & Vegetables', 'Dairy & Bakery', 'Snacks & Packaged Food', 'Beverages', 'Household Care']
DATA = [
('Kashmiri Apple','Fresh Valley','1 kg','Fruits & Vegetables',180,220),('Robusta Banana','Farm Fresh','1 dozen','Fruits & Vegetables',55,70),('Nagpur Orange','Citrus Farm','1 kg','Fruits & Vegetables',85,110),('Alphonso Mango','Mango House','1 kg','Fruits & Vegetables',240,280),('Green Grapes','Fresh Valley','500 g','Fruits & Vegetables',75,95),('Pomegranate','Farm Fresh','1 kg','Fruits & Vegetables',160,190),('Watermelon','Fresh Valley','1 pc','Fruits & Vegetables',65,85),('Papaya','Farm Fresh','1 pc','Fruits & Vegetables',50,65),('Tomato','Daily Harvest','1 kg','Fruits & Vegetables',32,45),('Potato','Daily Harvest','1 kg','Fruits & Vegetables',28,40),('Onion','Daily Harvest','1 kg','Fruits & Vegetables',35,48),('Carrot','Daily Harvest','500 g','Fruits & Vegetables',30,40),('Broccoli','Green Basket','1 pc','Fruits & Vegetables',55,70),('Spinach','Green Basket','1 bunch','Fruits & Vegetables',25,35),('Cucumber','Green Basket','500 g','Fruits & Vegetables',24,32),('Capsicum','Green Basket','500 g','Fruits & Vegetables',38,50),('Amul Toned Milk','Amul','1 L','Dairy & Bakery',58,64),('Farm Eggs','Happy Hens','6 pcs','Dairy & Bakery',48,58),('Whole Wheat Bread','Modern','400 g','Dairy & Bakery',42,50),('Brown Bread','Harvest','400 g','Dairy & Bakery',48,58),('Fresh Paneer','Amul','200 g','Dairy & Bakery',85,100),('Salted Butter','Amul','100 g','Dairy & Bakery',58,65),('Plain Curd','Mother Dairy','400 g','Dairy & Bakery',38,45),('Cheddar Cheese','Go Cheese','200 g','Dairy & Bakery',125,145),('Greek Yogurt','Epigamia','200 g','Dairy & Bakery',65,75),('Chocolate Muffin','The Baker','2 pcs','Dairy & Bakery',70,85),('Potato Chips','Lays','52 g','Snacks & Packaged Food',20,25),('Masala Peanuts','Haldiram','200 g','Snacks & Packaged Food',55,65),('Digestive Biscuits','Britannia','250 g','Snacks & Packaged Food',35,42),('Oats Cookies','Sunfeast','150 g','Snacks & Packaged Food',45,55),('Instant Noodles','Maggi','Pack of 4','Snacks & Packaged Food',56,64),('Trail Mix','Nutty Gritties','200 g','Snacks & Packaged Food',145,165),('Popcorn','Act II','100 g','Snacks & Packaged Food',35,42),('Granola Bar','Yoga Bar','6 pcs','Snacks & Packaged Food',120,140),('Dark Chocolate','Amul','150 g','Snacks & Packaged Food',95,110),('Roasted Makhana','Farmley','80 g','Snacks & Packaged Food',85,99),('Orange Juice','Real','1 L','Beverages',105,120),('Mango Drink','Frooti','1 L','Beverages',65,75),('Green Tea','Tetley','25 bags','Beverages',145,165),('Ground Coffee','Bru','100 g','Beverages',115,130),('Mineral Water','Bisleri','1 L','Beverages',20,25),('Coconut Water','Raw Pressery','1 L','Beverages',110,130),('Cola','Coca-Cola','750 ml','Beverages',40,45),('Lemon Iced Tea','Paper Boat','250 ml','Beverages',35,42),('Apple Juice','Tropicana','1 L','Beverages',115,130),('Cold Coffee','Nescafe','180 ml','Beverages',40,48),('Sweet Lime','Citrus Farm','1 kg','Fruits & Vegetables',70,85),('Guava','Farm Fresh','1 kg','Fruits & Vegetables',65,80),('Sweet Corn','Green Basket','2 pcs','Fruits & Vegetables',45,55),('Strawberries','Fresh Valley','200 g','Fruits & Vegetables',110,130),('Mozzarella Cheese','Go Cheese','200 g','Dairy & Bakery',135,155),('Multigrain Bread','Harvest','400 g','Dairy & Bakery',55,65),('Protein Bar','Yoga Bar','50 g','Snacks & Packaged Food',40,50),('Sparkling Water','Bisleri','750 ml','Beverages',35,45),
]

class Command(BaseCommand):
    help = 'Create the FreshCart demo vendor, customer, categories and 54 sample products.'

    def add_arguments(self, parser):
        parser.add_argument('--with-orders', action='store_true')

    def handle(self, *args, **options):
        vendor_user, _ = User.objects.get_or_create(username='Priya', defaults={'email':'priya@example.com'})
        vendor_user.set_password('secret123'); vendor_user.save()
        customer, _ = User.objects.get_or_create(username='Arjun', defaults={'email':'arjun@example.com'})
        customer.set_password('secret123'); customer.save()
        vp, _ = UserProfile.objects.get_or_create(user=vendor_user); vp.role='vendor'; vp.save()
        cp, _ = UserProfile.objects.get_or_create(user=customer); cp.role='customer'; cp.save()
        vendor, _ = Vendor.objects.get_or_create(user=vendor_user, defaults={'store_name':'Priya Fresh Store','phone':'9999999999','address':'Hyderabad, Telangana'})
        categories = {name: Category.objects.get_or_create(name=name)[0] for name in CATEGORIES}
        deals = {9,11,18,20,42,50}
        for index, (name, brand, unit, cat, price, mrp) in enumerate(DATA, start=1):
            Product.objects.update_or_create(name=name, defaults={'brand':brand,'unit':unit,'category':categories[cat],'price':Decimal(str(price)),'mrp':Decimal(str(mrp)),'stock':100,'image':f"https://loremflickr.com/600/600/{name.replace(' ', ',')}",'description':f'Fresh quality {name.lower()} selected for your everyday needs.','is_deal':index in deals,'vendor':vendor})
        self.stdout.write(self.style.SUCCESS(f'Prepared {len(DATA)} sample products.'))
        if options['with_orders']:
            Order.objects.filter(user=customer).delete()
            products = list(Product.objects.filter(vendor=vendor).order_by('id')[:6])
            for idx, product in enumerate(products):
                order = Order.objects.create(user=customer,total_amount=product.price,delivery_address='Arjun, Hyderabad, Telangana',address={'full_name':'Arjun','phone':'9999999998','address':'Test Road','city':'Hyderabad','state':'Telangana','pincode':'500001'},payment_method='COD',delivery_slot='MORNING',status='placed')
                order.created_at = timezone.now()-timedelta(days=idx)
                order.save(update_fields=['created_at'])
                OrderItem.objects.create(order=order,product=product,quantity=1,price=product.price)
            self.stdout.write(self.style.SUCCESS('Created six demo orders.'))

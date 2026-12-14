
import random

from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from django.db.models import Avg, Count

from products.models import Product, Review


class Command(BaseCommand):
    help = "Add varied demo reviews to existing FreshCart products"

    REVIEWERS = [
        "freshcart_reviewer_01",
        "freshcart_reviewer_02",
        "freshcart_reviewer_03",
        "freshcart_reviewer_04",
        "freshcart_reviewer_05",
        "freshcart_reviewer_06",
        "freshcart_reviewer_07",
        "freshcart_reviewer_08",
    ]

    REVIEW_TEXTS = {
        3: [
            "Quality is okay for the price.",
            "Decent product, but there is room for improvement.",
            "Average experience. Packaging could be better.",
            "Good enough for regular use.",
            "The product was satisfactory overall.",
            "Not bad, but I expected slightly better quality.",
        ],
        4: [
            "Good quality and value for money.",
            "Fresh product and nicely packed.",
            "Happy with the quality. Would order again.",
            "Very good product for everyday use.",
            "Nice experience. Delivery was smooth.",
            "Good product and reasonable pricing.",
            "Quality was better than expected.",
        ],
        5: [
            "Excellent quality. Very happy with this purchase!",
            "Amazing product. Definitely ordering again!",
            "Great quality and excellent value for money.",
            "Loved this product. Highly recommended!",
            "Very fresh and delivered in good condition.",
            "Excellent experience from FreshCart!",
            "Completely satisfied with the product.",
        ],
    }

    def handle(self, *args, **options):
        reviewers = []

        # Create separate demo reviewer accounts.
        for username in self.REVIEWERS:
            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": f"{username}@example.invalid"
                },
            )

            if created:
                user.set_unusable_password()
                user.save(update_fields=["password"])

            reviewers.append(user)

        products = Product.objects.all().order_by("id")

        if not products.exists():
            self.stdout.write(
                self.style.WARNING("No existing products found.")
            )
            return

        created_count = 0
        updated_count = 0

        for product in products:
            # Each product gets a repeatable but different selection.
            rng = random.Random(product.id)

            number_of_reviews = rng.randint(5, 8)
            selected_reviewers = rng.sample(
                reviewers, number_of_reviews
            )

            # Vary ratings to make rating filters useful.
            ratings = [3, 4, 4, 5, 5, 3, 4, 5]
            rng.shuffle(ratings)

            for user, rating in zip(selected_reviewers, ratings):
                comment = rng.choice(self.REVIEW_TEXTS[rating])

                review, created = Review.objects.update_or_create(
                    product=product,
                    user=user,
                    defaults={
                        "rating": rating,
                        "comment": "[DEMO] " + comment,
                    },
                )

                if created:
                    created_count += 1
                else:
                    updated_count += 1

            # Include all reviews when calculating product rating.
            stats = product.reviews.aggregate(
                average=Avg("rating"),
                total=Count("id"),
            )

            product.rating = round(stats["average"] or 0, 1)
            product.total_reviews = stats["total"]

            product.save(
                update_fields=["rating", "total_reviews"]
            )

            self.stdout.write(
                f"{product.name}: "
                f"{product.rating}/5 "
                f"({product.total_reviews} reviews)"
            )

        self.stdout.write("")
        self.stdout.write(
            self.style.SUCCESS(
                f"Finished! Created {created_count} demo reviews, "
                f"updated {updated_count} demo reviews "
                f"across {products.count()} existing products."
            )
        )

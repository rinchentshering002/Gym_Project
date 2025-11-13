from django.db import models
from django.contrib.auth.models import AbstractUser, Group, Permission

# ----------------------
# User Profile
# ----------------------
class UserProfile(AbstractUser):
    phone = models.CharField(max_length=15, blank=True)
    is_member = models.BooleanField(default=True)
    profile_pic = models.ImageField(upload_to='profile_pics/', blank=True, null=True)

    groups = models.ManyToManyField(
        Group,
        related_name='gym_userprofile_groups',
        blank=True,
        help_text='The groups this user belongs to.',
        verbose_name='groups'
    )

    user_permissions = models.ManyToManyField(
        Permission,
        related_name='gym_userprofile_permissions',
        blank=True,
        help_text='Specific permissions for this user.',
        verbose_name='user permissions'
    )

    def __str__(self):
        return self.username

# ----------------------
# Gym Plans
# ----------------------
class Plan(models.Model):
    plan_name = models.CharField(max_length=100)
    validity = models.PositiveIntegerField()  # in months
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.plan_name

# ----------------------
# Membership
# ----------------------
class Membership(models.Model):
    user = models.ForeignKey(UserProfile, on_delete=models.CASCADE)
    plan = models.ForeignKey(Plan, on_delete=models.SET_NULL, null=True)
    start_date = models.DateField(auto_now_add=True)
    end_date = models.DateField()
    active = models.BooleanField(default=True)

    def __str__(self):
        return f"{self.user.username} - {self.plan.plan_name if self.plan else 'No Plan'}"

# ----------------------
# Inventory / Equipment
# ----------------------
class Inventory(models.Model):
    name = models.CharField(max_length=100)
    quantity = models.IntegerField()
    status = models.CharField(max_length=50, choices=[('Available','Available'),('Broken','Broken')])
    last_updated = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name
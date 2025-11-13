from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import UserProfile, Plan, Membership, Inventory

# Custom admin for UserProfile
@admin.register(UserProfile)
class CustomUserAdmin(UserAdmin):
    model = UserProfile
    fieldsets = UserAdmin.fieldsets + (
        ('Additional Info', {'fields': ('phone', 'profile_pic', 'is_member')}),
    )
    list_display = ('username', 'email', 'phone', 'is_member', 'is_staff', 'is_active')
    list_filter = ('is_member', 'is_staff', 'is_active')

# Register the other models normally
admin.site.register(Plan)
admin.site.register(Membership)
admin.site.register(Inventory)

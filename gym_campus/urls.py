from django.urls import path
from . import views

urlpatterns = [
    # General pages
    path('', views.index, name='index'),
    path('signup/', views.signup_view, name='signup'),
    path('login/', views.login_view, name='login'),
    path('logout/', views.logout_view, name='logout'),
    path('plan/', views.plan, name='plan'),
    path('whyjoinus/', views.why_join_us, name='why_join_us'),

    # Dashboard & Profile
    path('dashboard/', views.dashboard, name='user_dashboard'),
    path('profile/', views.user_profile, name='user_profile'),
    path('profile/update-picture/', views.update_profile_picture, name='update_profile_picture'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('profile/change-password/', views.change_password, name='change_password'),

    # Members management
    path('members/', views.view_members, name='view_members'),
    path('upgrade-membership/', views.upgrade_membership, name='upgrade_membership'),

    # Plans management
    path('plans/', views.view_plan, name='view_plan'),
    path('plans/add/', views.add_plan, name='add_plan'),
    path('plans/delete/<int:plan_id>/', views.delete_plan, name='delete_plan'),

    # Payments
    path('payments/', views.view_payment, name='view_payment'),

    # Equipment
    path('inventory/', views.inventory_view, name='inventory'),  # HTML page
    path('equipment/data/', views.equipment_data, name='equipment_data'),  # JSON for JS
]

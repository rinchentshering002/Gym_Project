from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib.auth import login, logout, authenticate, update_session_auth_hash
from django.contrib import messages
from django.http import JsonResponse
from users.forms import SignUpForm
from .models import Plan, Membership, Inventory, UserProfile

# ======================
# General Pages
# ======================
def index(request):
    return render(request, 'index.html')

def plan(request):
    return render(request, 'plan.html')

def why_join_us(request):
    return render(request, 'whyjoinus.html')


# ======================
# Signup
# ======================
def signup_view(request):
    if request.method == 'POST':
        form = SignUpForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, "Account created successfully!")
            return redirect('user_dashboard')
        messages.error(request, "Please correct the errors below.")
    else:
        form = SignUpForm()
    return render(request, 'signup.html', {'form': form})


# ======================
# Login & Logout
# ======================
def login_view(request):
    if request.method == 'POST':
        username = request.POST.get('username')
        password = request.POST.get('password')
        user = authenticate(request, username=username, password=password)
        if user:
            login(request, user)
            expiry = 1209600 if request.POST.get('remember_me') else 0
            request.session.set_expiry(expiry)
            return redirect('user_dashboard')
        messages.error(request, "Invalid username or password")
    return render(request, 'registration/login.html')


@login_required
def logout_view(request):
    """
    Logs out the user and redirects to homepage (index.html)
    """
    logout(request)
    messages.success(request, "You have been logged out successfully")
    return redirect('index')


# ======================
# Dashboard
# ======================
@login_required
def dashboard(request):
    context = {
        'members': UserProfile.objects.all(),
        'plans': Plan.objects.all(),
        'inventory': Inventory.objects.all()
    }
    return render(request, 'user.html', context)


# ======================
# User Profile
# ======================
@login_required
def user_profile(request):
    return render(request, 'userprofile.html', {'user': request.user})


@login_required
def update_profile_picture(request):
    if request.method == "POST" and request.FILES.get('profile_picture'):
        profile_pic = request.FILES['profile_picture']
        user_profile = request.user

        if hasattr(user_profile, 'profile'):
            user_profile.profile.picture = profile_pic
            user_profile.profile.save()
        else:
            user_profile.picture = profile_pic
            user_profile.save()

        return JsonResponse({'success': True, 'message': 'Profile picture updated!'})
    return JsonResponse({'success': False, 'message': 'Invalid request'})


@login_required
def update_profile(request):
    if request.method == 'POST':
        user = request.user
        full_name = request.POST.get('full_name')
        email = request.POST.get('email')

        if full_name:
            name_parts = full_name.split()
            user.first_name = name_parts[0]
            user.last_name = ' '.join(name_parts[1:]) if len(name_parts) > 1 else ''
        if email:
            user.email = email
        user.save()
        messages.success(request, "Profile updated successfully!")
    return redirect('user_profile')


# ======================
# Members & Membership
# ======================
@login_required
def view_members(request):
    members = UserProfile.objects.all().order_by('id')
    return render(request, 'viewmembers.html', {'members': members})


@login_required
def upgrade_membership(request):
    if request.method == "POST":
        # handle upgrade logic here
        pass
    return render(request, 'upgrade_membership.html')


# ======================
# Plans Management
# ======================
@login_required
def view_plan(request):
    plans = Plan.objects.all().order_by('validity')
    return render(request, 'viewplan.html', {'plans': plans})


@login_required
def add_plan(request):
    if request.method == "POST":
        plan_name = request.POST.get('plan_name')
        validity = request.POST.get('validity')
        amount = request.POST.get('amount')

        if not plan_name or not validity or not amount:
            return JsonResponse({'success': False, 'message': 'All fields are required'})

        plan = Plan.objects.create(
            plan_name=plan_name,
            validity=int(validity),
            amount=float(amount)
        )
        return JsonResponse({'success': True, 'message': f"Plan '{plan.plan_name}' added!", 'plan_id': plan.id})

    return JsonResponse({'success': False, 'message': 'Invalid request'})


@login_required
def delete_plan(request, plan_id):
    try:
        plan = Plan.objects.get(id=plan_id)
        plan.delete()
        return JsonResponse({'success': True, 'message': 'Plan deleted successfully!'})
    except Plan.DoesNotExist:
        return JsonResponse({'success': False, 'message': 'Plan not found'})


# ======================
# View Payment
# ======================
@login_required
def view_payment(request):
    payments = Membership.objects.select_related('user').all().order_by('-id')
    return render(request, 'viewpayment.html', {'payments': payments})


# ======================
# Inventory
# ======================
@login_required
def inventory_view(request):
    is_admin = request.user.is_staff
    return render(request, 'inventory.html', {'is_admin': is_admin})


@login_required
def equipment_data(request):
    equipment = Inventory.objects.all().values('id', 'name', 'quantity', 'status')
    equipment_list = [
        {"id": eq['id'], "name": eq['name'], "total_no": eq['quantity'], "status": eq['status']}
        for eq in equipment
    ]
    return JsonResponse({"equipment": equipment_list})


# ======================
# Change Password
# ======================
@login_required
def change_password(request):
    if request.method == 'POST':
        user = request.user
        current_password = request.POST.get('current_password')
        new_password = request.POST.get('new_password')
        confirm_password = request.POST.get('confirm_password')

        if not user.check_password(current_password):
            messages.error(request, "Current password is incorrect.")
            return redirect('user_profile')

        if new_password != confirm_password:
            messages.error(request, "New passwords do not match.")
            return redirect('user_profile')

        user.set_password(new_password)
        user.save()
        update_session_auth_hash(request, user)
        messages.success(request, "Password changed successfully!")
    return redirect('user_profile')

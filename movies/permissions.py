from rest_framework import permissions
from rest_framework.permissions import SAFE_METHODS

class PublicReadAdminWrite(permissions.BasePermission):
    def has_permission(self , request , view):
        if request.method in SAFE_METHODS:
            return True
        return request.user.is_staff
    
class UserReadAdminWrite(permissions.BasePermission):
    def has_permission(self , request , view):
        if request.user.is_authenticated and request.method in SAFE_METHODS :
            return True
        return request.user.is_staff

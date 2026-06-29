from rest_framework import serializers
from django.contrib.auth.models import User
from django.contrib.auth import authenticate



class UserRegisterSerializer(serializers.ModelSerializer):
    confirm_password = serializers.CharField(write_only=True)
    
    class Meta:                         
        model = User                        
        fields = ('username', 'email', 'password' , 'confirm_password')
        extra_kwargs = {                       
            'password': {'write_only': True}   
        }                                     

    def create(self, validated_data):
        errors = {}
        validated_data.pop('confirm_password')
        user = User.objects.create_user(**validated_data)  
        return user
    
    def validate(self, data):
        errors = {}
        
        if User.objects.filter(email=data['email']).exists():
            errors['email'] = 'Email already exists' 
        
        if data['password'] != data['confirm_password']:
            errors['confirm_password'] = 'Passwords do not match' 
        
        if errors:
            raise serializers.ValidationError(errors) 
        
        return data  
    
    
class UserLoginSerializer(serializers.Serializer):
    username = serializers.CharField(max_length=150 , required=True , error_messages={'required': 'یوزرنیم الزامی ست'})
    password = serializers.CharField(max_length=150 , write_only=True , required=True , error_messages={'required': 'پسورد الزامی ست'})
    
    def validate(self, data):
        
        username = data.get('username')
        password = data.get('password')
        
        if not username or not password:
            raise serializers.ValidationError('Username and password are required')
        
        user = authenticate(username=username, password=password)
        
        if not user:            
            raise serializers.ValidationError('Invalid username or password')
        
        if not user.is_active:
            raise serializers.ValidationError('User is inactive')
        
        data['user'] = user
        return data
    
    
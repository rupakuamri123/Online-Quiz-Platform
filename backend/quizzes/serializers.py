# from rest_framework import serializers
# from .models import Category, Quiz, Question, Choice, UserAttempt, UserAnswer
# from django.contrib.auth.models import User

# class CategorySerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Category
#         fields = "__all__"

# class ChoiceSerializer(serializers.ModelSerializer):
#     class Meta:
#         model = Choice
#         fields = "__all__"

# class QuestionSerializer(serializers.ModelSerializer):
#     choices = ChoiceSerializer(many=True, read_only=True)

#     class Meta:
#         model = Question
#         fields = "__all__"

# class QuizSerializer(serializers.ModelSerializer):
#     category = CategorySerializer(read_only=True)
#     questions = QuestionSerializer(many=True, read_only=True)
#     level = serializers.CharField()

#     class Meta:
#         model = Quiz
#         fields = "__all__"

# class UserAnswerSerializer(serializers.ModelSerializer):
#     question = serializers.CharField(source='question.text', read_only=True)
#     user_answer = serializers.SerializerMethodField()
#     correct_answer = serializers.CharField(source='question.correct_answer', read_only=True)
#     is_correct = serializers.BooleanField(read_only=True)

#     class Meta:
#         model = UserAnswer
#         fields = "__all__"

#     def get_user_answer(self, obj):
#         return obj.selected_choice.text if obj.selected_choice else None

# class UserAttemptSerializer(serializers.ModelSerializer):
#     answers = UserAnswerSerializer(many=True, read_only=True)
#     username = serializers.CharField(source='user.username', read_only=True)

#     class Meta:
#         model = UserAttempt
#         fields = "__all__"


from rest_framework import serializers
from .models import Category, Quiz, Question, Choice, UserAttempt, UserAnswer
from django.contrib.auth.models import User

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"

class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = "__all__"

class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = "__all__"

class QuizSerializer(serializers.ModelSerializer):
    category = CategorySerializer(read_only=True)
    category_id = serializers.IntegerField(write_only=True, required=True)
    questions = QuestionSerializer(many=True, read_only=True)
    created_by = serializers.StringRelatedField(read_only=True)
    level = serializers.CharField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'category', 'category_id', 'created_by', 'duration_minutes', 'is_active', 'level', 'created_at', 'questions']

class UserAnswerSerializer(serializers.ModelSerializer):
    question = serializers.CharField(source='question.text', read_only=True)
    user_answer = serializers.SerializerMethodField()
    correct_answer = serializers.CharField(source='question.correct_answer', read_only=True)
    is_correct = serializers.BooleanField(read_only=True)

    class Meta:
        model = UserAnswer
        fields = "__all__"

    def get_user_answer(self, obj):
        return obj.selected_choice.text if obj.selected_choice else None

class UserAttemptSerializer(serializers.ModelSerializer):
    answers = UserAnswerSerializer(many=True, read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)

    class Meta:
        model = UserAttempt
        fields = "__all__"
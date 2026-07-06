"""
Views for ML app - Prediction APIs.
"""
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import MLModel, AIPrediction
from .serializers import (
    MLModelSerializer, AIPredictionSerializer,
    JobDemandInputSerializer, SalaryPredictionInputSerializer,
    SkillRecommendationInputSerializer, CareerRecommendationInputSerializer
)
from .predictor import (
    JobDemandForecaster, SalaryPredictor, SkillRecommender,
    CareerRecommender, IndustryGrowthPredictor, AIAnalysisBot
)


class TrainModelsView(APIView):
    """Train all ML models. Admin only."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        if request.user.role not in ['admin', 'government']:
            return Response({'error': 'Unauthorized'}, status=status.HTTP_403_FORBIDDEN)

        results = {}

        # Train Job Demand model
        jdf = JobDemandForecaster()
        results['job_demand'] = jdf.train()
        MLModel.objects.update_or_create(
            model_type='job_demand', defaults={
                'name': 'Job Demand Forecaster', 'version': '1.0',
                'is_active': True, 'training_data_info': results['job_demand']
            }
        )

        # Train Salary Prediction model
        sp = SalaryPredictor()
        results['salary'] = sp.train()
        MLModel.objects.update_or_create(
            model_type='salary_prediction', defaults={
                'name': 'Salary Predictor', 'version': '1.0',
                'is_active': True, 'training_data_info': results['salary']
            }
        )

        return Response({'message': 'Models trained successfully!', 'results': results})


class JobDemandPredictionView(APIView):
    """Predict job demand for given parameters."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = JobDemandInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        forecaster = JobDemandForecaster()
        result = forecaster.predict(data['year'], data['month'], data['industry'], data['district'])

        if request.user.is_authenticated:
            AIPrediction.objects.create(
                user=request.user, prediction_type='job_demand',
                input_data=data, output_data=result
            )
        return Response(result)


class SalaryPredictionView(APIView):
    """Predict salary based on profile."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = SalaryPredictionInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        predictor = SalaryPredictor()
        result = predictor.predict(
            data['experience'], data['education'], data['industry'],
            data['location'], data['num_skills']
        )

        if request.user.is_authenticated:
            AIPrediction.objects.create(
                user=request.user, prediction_type='salary_prediction',
                input_data=data, output_data=result
            )
        return Response(result)


class SkillRecommendationView(APIView):
    """Get skill recommendations."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = SkillRecommendationInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        recommender = SkillRecommender()
        result = recommender.recommend(
            data['current_skills'], data['target_industry'], data['experience_level']
        )
        return Response(result)


class CareerRecommendationView(APIView):
    """Get career path recommendations."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = CareerRecommendationInputSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        recommender = CareerRecommender()
        result = recommender.recommend(
            data['skills'], data['education'], data['experience'], data['preferred_industry']
        )
        return Response(result)


class IndustryGrowthView(APIView):
    """Get industry growth predictions."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        predictor = IndustryGrowthPredictor()
        result = predictor.predict_growth()
        return Response(result)


class AIAnalysisView(APIView):
    """AI Analysis Bot - Employment trend analysis."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        bot = AIAnalysisBot()
        analysis_type = request.query_params.get('type', 'trends')

        if analysis_type == 'trends':
            return Response(bot.analyze_employment_trends())
        elif analysis_type == 'district':
            district = request.query_params.get('district')
            return Response(bot.generate_district_analysis(district))
        elif analysis_type == 'forecast':
            months = int(request.query_params.get('months', 12))
            return Response({'forecast': bot.forecast_future_demand(months)})
        else:
            return Response(bot.analyze_employment_trends())


class PredictionHistoryView(generics.ListAPIView):
    """User's prediction history."""
    serializer_class = AIPredictionSerializer

    def get_queryset(self):
        return AIPrediction.objects.filter(user=self.request.user)


class MLModelListView(generics.ListAPIView):
    """List all ML models (admin)."""
    serializer_class = MLModelSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = MLModel.objects.all()

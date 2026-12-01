import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider } from 'antd';
import { Toaster } from 'react-hot-toast';
import { TestProvider } from './contexts/TestContext.jsx';
import './index.css';

// Import pages
import Login from './pages/Login';
import Register from './pages/Register';
import Test from './pages/Test';
import AdminLayout from './layouts/AdminLayout';

// Admin pages
import UserList from './pages/admin/UserList';
import DeletedContacts from './pages/admin/DeletedContacts';
import UserDetail from './pages/admin/UserDetail';
import BannerListPage from './pages/admin/BannerListPage';
import CreateBannerPage from './pages/admin/CreateBannerPage';
import News from './pages/admin/News';
import NewsDetail from './pages/admin/NewsDetail';
import NewsEdit from './pages/admin/NewsEdit';
import AddNews from './pages/admin/AddNews';
import Materials from './pages/admin/Materials';
import MaterialUpload from './pages/admin/MaterialUpload';
import Blocks from './pages/admin/Blocks';
import Types from './pages/admin/Types';
import Upload from './pages/admin/Upload';
import Edit from './pages/admin/Edit';
import Question from './pages/admin/Question';
import Questions from './pages/admin/Questions';
import Reports from './pages/admin/Reports';
import Export from './pages/admin/Export';
import Pdf from './pages/admin/Pdf';
import PdfPremium from './pages/admin/PdfPremium';
import ViewFreeMaterials from './pages/admin/ViewFreeMaterials';
import UploadFreeMaterial from './pages/admin/UploadFreeMaterial';
import TopicVideos from './pages/admin/TopicVideos';
import AddTopicVideo from './pages/admin/AddTopicVideo';
import SendNotification from './pages/admin/SendNotification';
import NotificationHistory from './pages/admin/NotificationHistory';
import Coupons from './pages/admin/Coupons';
import Payments from './pages/admin/Payments';
import NeetPlansPage from './pages/admin/NeetPlansPage';
import CreateNeetPlanPage from './pages/admin/CreateNeetPlanPage';
import EditNeetPlanPage from './pages/admin/EditNeetPlanPage';
import TestSeriesPage from './pages/admin/TestSeriesPage';
import TestSeriesPackageFormPage from './pages/admin/TestSeriesPackageFormPage';
import TestSeriesTestsPage from './pages/admin/TestSeriesTestsPage';
import TestSeriesTestFormPage from './pages/admin/TestSeriesTestFormPage';
import ManageTestQuestionsPage from './pages/admin/ManageTestQuestionsPage';
import TestSeriesQuestionsPage from './pages/admin/TestSeriesQuestionsPage';
import TestSeriesQuestionFormPage from './pages/admin/TestSeriesQuestionFormPage';
import TestSeriesPurchasesPage from './pages/admin/TestSeriesPurchasesPage';
import TestSeriesBannersPage from './pages/admin/TestSeriesBannersPage';
import SubscriptionFeaturesPage from './pages/admin/SubscriptionFeaturesPage';
import AppSettings from './pages/admin/AppSettings';
import AiDictionary from './pages/admin/AiDictionary';
import TestSeriesAiDictionary from './pages/admin/TestSeriesAiDictionary';
import AiDictionaryEntries from './pages/admin/AiDictionaryEntries';
import SalesAgentConversations from './pages/admin/SalesAgentConversations';
import SalesAgentConversationDetail from './pages/admin/SalesAgentConversationDetail';
import SalesAgentCampaigns from './pages/admin/SalesAgentCampaigns';
import SalesAgentCampaignNew from './pages/admin/SalesAgentCampaignNew';
import SalesAgentKnowledgeBase from './pages/admin/SalesAgentKnowledgeBase';
import SalesAgentPersonalCoupons from './pages/admin/SalesAgentPersonalCoupons';
import AiChatUsage from './pages/admin/AiChatUsage';
import Translation from './pages/admin/Translation';
import TranslationEntries from './pages/admin/TranslationEntries';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

function App() {
  return (
    <>
    <Toaster position="top-right" />
    <ConfigProvider theme={{
      token: {
        colorPrimary: '#693f86',
        colorLink: '#693f86',
        borderRadius: 8,
        fontFamily: "'Satoshi', 'Segoe UI', sans-serif",
        colorBgContainer: '#ffffff',
      },
      components: {
        Menu: {
          darkItemBg: 'transparent',
          darkSubMenuItemBg: 'rgba(0,0,0,0.18)',
          darkItemSelectedBg: 'rgba(255,255,255,0.16)',
          darkItemSelectedColor: '#ffffff',
          darkItemColor: 'rgba(255,255,255,0.65)',
          darkItemHoverBg: 'rgba(255,255,255,0.08)',
          darkItemHoverColor: '#ffffff',
          itemHeight: 40,
          itemMarginInline: 0,
          itemBorderRadius: 8,
          subMenuItemBorderRadius: 6,
          collapsedIconSize: 18,
          iconSize: 15,
          fontSize: 13,
        },
        Layout: {
          siderBg: 'transparent',
          bodyBg: '#f4f5f7',
        },
        Button: {
          borderRadius: 8,
        },
      },
    }}>
    <BrowserRouter>
      <TestProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/test" element={<Test />} />

          {/* Protected Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }>
            <Route index element={<Navigate to="types" replace />} />
            <Route path="user" element={<UserList />} />
            <Route path="user/:id" element={<UserDetail />} />
            <Route path="deleted-contacts" element={<DeletedContacts />} />
            <Route path="banners" element={<BannerListPage />} />
            <Route path="addbanners" element={<CreateBannerPage />} />
            <Route path="news" element={<News />} />
            <Route path="news/:id" element={<NewsDetail />} />
            <Route path="news/edit/:id" element={<NewsEdit />} />
            <Route path="addnews" element={<AddNews />} />
            <Route path="materials" element={<Materials />} />
            <Route path="material-upload" element={<MaterialUpload />} />
            <Route path="blocks" element={<Blocks />} />
            <Route path="types" element={<Types />} />
            <Route path="upload" element={<Upload />} />
            <Route path="edit" element={<Edit />} />
            <Route path="question" element={<Question />} />
            <Route path="questions" element={<Questions />} />
            <Route path="reports" element={<Reports />} />
            <Route path="export" element={<Export />} />
            <Route path="pdf" element={<Pdf />} />
            <Route path="pdf-premium" element={<PdfPremium />} />
            <Route path="free-materials" element={<ViewFreeMaterials />} />
            <Route path="free-material-upload" element={<UploadFreeMaterial />} />
            <Route path="topic-videos" element={<TopicVideos />} />
            <Route path="topic-video-add" element={<AddTopicVideo />} />
            <Route path="send-notification" element={<SendNotification />} />
            <Route path="notification-history" element={<NotificationHistory />} />
            <Route path="coupons" element={<Coupons />} />
            <Route path="payments" element={<Payments />} />
            <Route path="neet-plans" element={<NeetPlansPage />} />
            <Route path="neet-plans/create" element={<CreateNeetPlanPage />} />
            <Route path="neet-plans/edit/:id" element={<EditNeetPlanPage />} />

            {/* Test Series */}
            <Route path="test-series" element={<TestSeriesPage />} />
            <Route path="test-series/purchases" element={<TestSeriesPurchasesPage />} />
            <Route path="test-series/banners" element={<TestSeriesBannersPage />} />
            <Route path="test-series/questions" element={<TestSeriesQuestionsPage />} />
            <Route path="test-series/questions/add" element={<TestSeriesQuestionFormPage />} />
            <Route path="test-series/questions/edit/:questionId" element={<TestSeriesQuestionFormPage />} />
            <Route path="test-series/create" element={<TestSeriesPackageFormPage />} />
            <Route path="test-series/:packageId/edit" element={<TestSeriesPackageFormPage />} />
            <Route path="test-series/:packageId/tests" element={<TestSeriesTestsPage />} />
            <Route path="test-series/:packageId/tests/create" element={<TestSeriesTestFormPage />} />
            <Route path="test-series/tests/:testId/edit" element={<TestSeriesTestFormPage />} />
            <Route path="test-series/tests/:testId/manage-questions" element={<ManageTestQuestionsPage />} />

            {/* Subscription Features */}
            <Route path="subscription-features" element={<SubscriptionFeaturesPage />} />

            {/* App Settings */}
            <Route path="settings" element={<AppSettings />} />

            {/* AI */}
            <Route path="ai/dictionary" element={<AiDictionary />} />
            <Route path="ai/test-series-dictionary" element={<TestSeriesAiDictionary />} />
            <Route path="ai/dictionary/entries" element={<AiDictionaryEntries />} />
            <Route path="ai/translation" element={<Translation />} />
            <Route path="ai/translation/entries" element={<TranslationEntries />} />
            <Route path="ai/chat-usage" element={<AiChatUsage />} />
            <Route path="sales-agent/conversations" element={<SalesAgentConversations />} />
            <Route path="sales-agent/conversations/:id" element={<SalesAgentConversationDetail />} />
            <Route path="sales-agent/campaigns" element={<SalesAgentCampaigns />} />
            <Route path="sales-agent/campaigns/new" element={<SalesAgentCampaignNew />} />
            <Route path="sales-agent/knowledge" element={<SalesAgentKnowledgeBase />} />
            <Route path="sales-agent/personal-coupons" element={<SalesAgentPersonalCoupons />} />
          </Route>

          {/* Redirect root to login */}
          <Route path="/" element={<Navigate to="/login" replace />} />

          {/* Catch all - redirect to login */}
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </TestProvider>
    </BrowserRouter>
    </ConfigProvider>
    </>
  );
}

export default App;

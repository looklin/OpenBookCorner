import React, { useState } from 'react';
import { useAppStore } from '../lib/store';
import { MessageSquarePlus, BookPlus, Clock, Upload, ListOrdered, Heart, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function CommunityView() {
  const { activities, wishlist, loading, addBook, addBanner, addWish, voteWish } = useAppStore();
  const [activeTab, setActiveTab] = useState<'activities' | 'request' | 'contribute' | 'banner' | 'wishlist'>('activities');

  const [requestTitle, setRequestTitle] = useState('');
  const [requestUser, setRequestUser] = useState('');
  const [requestLoading, setRequestLoading] = useState(false);

  const [contributeTitle, setContributeTitle] = useState('');
  const [contributeAuthor, setContributeAuthor] = useState('');
  const [contributeDesc, setContributeDesc] = useState('');
  const [contributeTag1, setContributeTag1] = useState('');
  const [contributeTag2, setContributeTag2] = useState('');
  const [contributeUser, setContributeUser] = useState('');
  const [contributeCoverFile, setContributeCoverFile] = useState<File | null>(null);
  const [contributeCoverPreview, setContributeCoverPreview] = useState<string | null>(null);
  const [contributeLoading, setContributeLoading] = useState(false);

  const [bannerMediaFile, setBannerMediaFile] = useState<File | null>(null);
  const [bannerMediaPreview, setBannerMediaPreview] = useState<{ url: string, type: 'image' | 'video' } | null>(null);
  const [bannerMessage, setBannerMessage] = useState('');
  const [bannerUser, setBannerUser] = useState('');
  const [bannerLoading, setBannerLoading] = useState(false);

  const [voteLoadingId, setVoteLoadingId] = useState<string | null>(null);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requestTitle && requestUser) {
      setRequestLoading(true);
      try {
        await addWish(requestTitle, requestUser);
        setRequestTitle('');
        setRequestUser('');
        setActiveTab('wishlist');
      } catch (err) {
        alert(err instanceof Error ? err.message : '提交失败');
      } finally {
        setRequestLoading(false);
      }
    }
  };

  const handleContributeCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setContributeCoverFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setContributeCoverPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleContribute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contributeTitle && contributeAuthor && contributeUser && contributeTag1 && contributeTag2 && contributeCoverFile) {
      setContributeLoading(true);
      try {
        await addBook({
          title: contributeTitle,
          author: contributeAuthor,
          cover: '', // 将被上传后的URL替换
          description: contributeDesc || '热心读者捐赠的图书。',
          tags: [contributeTag1, contributeTag2],
          contributor: contributeUser,
        }, contributeCoverFile);
        setContributeTitle('');
        setContributeAuthor('');
        setContributeDesc('');
        setContributeTag1('');
        setContributeTag2('');
        setContributeUser('');
        setContributeCoverFile(null);
        setContributeCoverPreview(null);
        setActiveTab('activities');
      } catch (err) {
        alert(err instanceof Error ? err.message : '捐赠失败');
      } finally {
        setContributeLoading(false);
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const isVideo = file.type.startsWith('video/');
      setBannerMediaFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerMediaPreview({
          url: reader.result as string,
          type: isVideo ? 'video' : 'image'
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bannerMediaFile && bannerMessage && bannerUser) {
      setBannerLoading(true);
      try {
        const isVideo = bannerMediaFile.type.startsWith('video/');
        await addBanner({
          mediaUrl: '', // 将被上传后的URL替换
          mediaType: isVideo ? 'video' : 'image',
          uploaderName: bannerUser,
          message: bannerMessage,
          theme: '分享',
        }, bannerMediaFile);
        setBannerMediaFile(null);
        setBannerMediaPreview(null);
        setBannerMessage('');
        setBannerUser('');
        setActiveTab('activities');
      } catch (err) {
        alert(err instanceof Error ? err.message : '更新失败');
      } finally {
        setBannerLoading(false);
      }
    }
  };

  const handleVote = async (id: string) => {
    setVoteLoadingId(id);
    try {
      await voteWish(id);
    } catch (err) {
      alert(err instanceof Error ? err.message : '投票失败');
    } finally {
      setVoteLoadingId(null);
    }
  };

  // 加载状态
  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Loader2 className="animate-spin text-duo-blue" size={48} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-in fade-in duration-500">
      <div className="mb-12 text-center">
        <p className="font-bold text-xs uppercase tracking-widest text-duo-blue mb-2">Community Hub</p>
        <h1 className="text-4xl md:text-5xl font-extrabold text-on-surface mb-4">共建图书角</h1>
        <p className="text-on-surface-variant font-bold max-w-xl mx-auto">
          这里是大家共同维护的数字角落。您可以许愿想看的书，也可以将您的藏书分享给所有人。
        </p>
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-12">
        <TabButton active={activeTab === 'activities'} onClick={() => setActiveTab('activities')} icon={<Clock size={20} />} label="最新动态" />
        <TabButton active={activeTab === 'wishlist'} onClick={() => setActiveTab('wishlist')} icon={<ListOrdered size={20} />} label="心愿榜单" />
        <TabButton active={activeTab === 'request'} onClick={() => setActiveTab('request')} icon={<MessageSquarePlus size={20} />} label="许愿图书" />
        <TabButton active={activeTab === 'contribute'} onClick={() => setActiveTab('contribute')} icon={<BookPlus size={20} />} label="捐赠图书" />
        <TabButton active={activeTab === 'banner'} onClick={() => setActiveTab('banner')} icon={<Upload size={20} />} label="更新横幅" />
      </div>

      <div className="bg-surface rounded-3xl p-6 md:p-10 border-4 border-outline shadow-sm">
        {activeTab === 'activities' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-extrabold text-on-surface mb-6 text-center">图书动态</h2>
            {activities.length === 0 ? (
              <p className="text-on-surface-variant text-center py-12 font-bold">暂无动态</p>
            ) : (
              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-6 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-1 before:bg-outline">
                {activities.map((activity, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    key={activity.id}
                    className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group"
                  >
                    <div className="flex items-center justify-center w-12 h-12 rounded-full border-4 border-outline bg-surface text-duo-blue shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10">
                      {activity.type === 'borrow' && <BookPlus size={20} />}
                      {activity.type === 'contribute' && <BookPlus size={20} />}
                      {activity.type === 'request' && <MessageSquarePlus size={20} />}
                      {activity.type === 'banner' && <Upload size={20} />}
                      {activity.type === 'return' && <BookPlus size={20} />}
                    </div>
                    <div className="w-[calc(100%-4rem)] md:w-[calc(50%-3rem)] p-5 rounded-2xl bg-surface-container border-2 border-outline shadow-sm">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-extrabold text-base text-on-surface">{activity.user}</span>
                        <span className="text-xs font-bold text-outline-variant">
                          {new Date(activity.time).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-on-surface-variant">{activity.content}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'wishlist' && (
          <div className="space-y-8">
            <h2 className="text-2xl font-extrabold text-on-surface mb-6 text-center">心愿榜单</h2>
            <p className="text-center text-sm font-bold text-on-surface-variant mb-8">如果这里有您读过或闲置的书，欢迎捐赠！</p>
            {wishlist.length === 0 ? (
              <p className="text-on-surface-variant text-center py-12 font-bold">暂无心愿，快去许愿第一本书吧！</p>
            ) : (
              <div className="space-y-4">
                {wishlist.map((item, index) => (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    key={item.id}
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 rounded-2xl bg-surface-container border-2 border-outline shadow-sm gap-4 hover:border-duo-blue transition-colors group"
                  >
                    <div className="flex items-center gap-4 flex-grow">
                      <div className="w-10 h-10 rounded-full bg-white border-2 border-outline flex items-center justify-center font-extrabold text-duo-blue shrink-0">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-lg text-on-surface">《{item.title}》</h3>
                        <p className="text-xs font-bold text-outline-variant mt-1">
                          由 {item.user} 在 {new Date(item.time).toLocaleDateString()} 许愿
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end border-t-2 sm:border-t-0 border-outline pt-4 sm:pt-0">
                      <div className="flex items-center gap-1.5 text-duo-red">
                        <Heart size={18} className="fill-current" />
                        <span className="font-bold text-sm">{item.votes} 人想看</span>
                      </div>
                      <button
                        onClick={() => handleVote(item.id)}
                        disabled={voteLoadingId === item.id}
                        className="btn-duo btn-duo-outline px-4 py-2 text-xs disabled:opacity-50"
                      >
                        {voteLoadingId === item.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          '+1 同求'
                        )}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'request' && (
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleRequest} className="space-y-6 max-w-md mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-extrabold mb-2 text-on-surface">许愿图书</h2>
              <p className="text-sm font-bold text-on-surface-variant">告诉大家你想看什么书，也许会有好心人捐赠哦。</p>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">书名</label>
              <input required type="text" value={requestTitle} onChange={e => setRequestTitle(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="例如：《百年孤独》" />
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">您的称呼</label>
              <input required type="text" value={requestUser} onChange={e => setRequestUser(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="怎么称呼您" />
            </div>
            <button type="submit" disabled={requestLoading} className="w-full btn-duo btn-duo-blue py-4 text-lg mt-4 disabled:opacity-50">
              {requestLoading ? <Loader2 className="animate-spin mx-auto" size={24} /> : '提交心愿'}
            </button>
          </motion.form>
        )}

        {activeTab === 'contribute' && (
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleContribute} className="space-y-6 max-w-md mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-extrabold mb-2 text-on-surface">捐赠图书</h2>
              <p className="text-sm font-bold text-on-surface-variant">将闲置的好书分享给同事，让知识流动起来。</p>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">书名</label>
              <input required type="text" value={contributeTitle} onChange={e => setContributeTitle(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="图书名称" />
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">图书封面</label>
              <div className="relative">
                <input
                  required={!contributeCoverFile}
                  type="file"
                  accept="image/*"
                  onChange={handleContributeCoverChange}
                  className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-duo-blue/10 file:text-duo-blue hover:file:bg-duo-blue/20"
                />
                {contributeCoverPreview && (
                  <div className="mt-4 rounded-xl overflow-hidden border-2 border-outline aspect-[3/4] relative w-1/2 mx-auto">
                    <img src={contributeCoverPreview} alt="Cover Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => {
                        setContributeCoverFile(null);
                        setContributeCoverPreview(null);
                      }}
                      className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-black/70 backdrop-blur-sm"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">作者</label>
              <input required type="text" value={contributeAuthor} onChange={e => setContributeAuthor(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="作者名称" />
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">简介 (可选)</label>
              <textarea value={contributeDesc} onChange={e => setContributeDesc(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none resize-none h-24 placeholder:text-outline-variant" placeholder="简单介绍一下这本书..." />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">标签 1</label>
                <input required type="text" value={contributeTag1} onChange={e => setContributeTag1(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="例如：文学" />
              </div>
              <div className="space-y-2">
                <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">标签 2</label>
                <input required type="text" value={contributeTag2} onChange={e => setContributeTag2(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="例如：历史" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">您的称呼</label>
              <input required type="text" value={contributeUser} onChange={e => setContributeUser(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="怎么称呼您" />
            </div>
            <button type="submit" disabled={contributeLoading} className="w-full btn-duo btn-duo-green py-4 text-lg mt-4 disabled:opacity-50">
              {contributeLoading ? <Loader2 className="animate-spin mx-auto" size={24} /> : '确认捐赠'}
            </button>
          </motion.form>
        )}

        {activeTab === 'banner' && (
          <motion.form initial={{ opacity: 0 }} animate={{ opacity: 1 }} onSubmit={handleBannerUpload} className="space-y-6 max-w-md mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-extrabold mb-2 text-on-surface">更新首页横幅</h2>
              <p className="text-sm font-bold text-duo-green">
                上传一张图片，并留下一句话。24小时内无人替换则一直展示
                <span className="text-duo-red">（可以匿名，内容需积极向上）。</span>
              </p>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">上传图片</label>
              <div className="relative">
                <input
                  required={!bannerMediaFile}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-duo-blue/10 file:text-duo-blue hover:file:bg-duo-blue/20"
                />
                {bannerMediaPreview && (
                  <div className="mt-4 rounded-xl overflow-hidden border-2 border-outline aspect-video relative">
                    {bannerMediaPreview.type === 'video' ? (
                      <video src={bannerMediaPreview.url} className="w-full h-full object-cover" autoPlay muted loop playsInline />
                    ) : (
                      <img src={bannerMediaPreview.url} alt="Preview" className="w-full h-full object-cover" />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setBannerMediaFile(null);
                        setBannerMediaPreview(null);
                      }}
                      className="absolute top-2 right-2 bg-black/50 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-black/70 backdrop-blur-sm"
                    >
                      ×
                    </button>
                  </div>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">想说的话</label>
              <input required type="text" value={bannerMessage} onChange={e => setBannerMessage(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="分享此刻的心情..." />
            </div>
            <div className="space-y-2">
              <label className="font-bold text-xs uppercase tracking-widest text-on-surface-variant ml-2">您的称呼</label>
              <input required type="text" value={bannerUser} onChange={e => setBannerUser(e.target.value)} className="w-full bg-surface-container border-2 border-outline rounded-2xl px-4 py-3 font-bold text-on-surface focus:border-duo-blue focus:bg-surface transition-all outline-none placeholder:text-outline-variant" placeholder="怎么称呼您" />
            </div>
            <button type="submit" disabled={bannerLoading} className="w-full btn-duo btn-duo-blue py-4 text-lg mt-4 disabled:opacity-50">
              {bannerLoading ? <Loader2 className="animate-spin mx-auto" size={24} /> : '更新横幅'}
            </button>
          </motion.form>
        )}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-6 py-3 rounded-2xl font-extrabold transition-all border-2 border-b-4 ${active
          ? 'bg-duo-blue/10 text-duo-blue border-duo-blue'
          : 'bg-white text-on-surface-variant border-outline hover:bg-surface-container'
        } ${active ? 'translate-y-0.5 border-b-2' : ''}`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
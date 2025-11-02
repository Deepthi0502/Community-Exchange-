import { useState, useEffect } from 'react';
import { Users, Plus, Send, MessageSquare } from 'lucide-react';
import { getGroups, joinGroup, addGroupPost, getUsers, getCurrentUser } from '../lib/storage';
import { Modal } from '../components/Modal';
import { VerifiedBadge } from '../components/VerifiedBadge';
import { useToast } from '../contexts/ToastContext';

export const CommunityGroups = () => {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [showPostModal, setShowPostModal] = useState(false);
  const [postText, setPostText] = useState('');
  const { showToast } = useToast();
  const users = getUsers();
  const currentUser = getCurrentUser();
  const user = users.find(u => u.id === currentUser?.id || u.email === currentUser);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = () => {
    setGroups(getGroups());
  };

  const handleJoinGroup = (groupId) => {
    joinGroup(groupId, user?.id);
    showToast('Joined group successfully!', 'success');
    loadGroups();
  };

  const handleCreatePost = () => {
    if (!postText.trim() || !selectedGroup) return;

    addGroupPost(selectedGroup.id, {
      userId: user?.id,
      text: postText,
    });

    setPostText('');
    setShowPostModal(false);
    showToast('Post created!', 'success');
    loadGroups();
    setSelectedGroup(groups.find(g => g.id === selectedGroup.id));
  };

  const isMember = (group) => {
    return group.members?.includes(user?.id) || user?.groups?.includes(group.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Community Groups</h1>
      </div>

      {!selectedGroup ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {groups.map((group) => (
            <div key={group.id} className="card hover:shadow-md transition-shadow cursor-pointer"
              onClick={() => setSelectedGroup(group)}
            >
              <div className="w-full h-32 bg-gradient-to-br from-sage to-mint rounded-lg mb-4 flex items-center justify-center">
                <Users className="w-12 h-12 text-white" />
              </div>
              <h3 className="font-semibold text-lg mb-2">{group.title}</h3>
              <p className="text-sm text-taupe mb-4 line-clamp-2">{group.description}</p>
              <div className="flex items-center justify-between pt-3 border-t">
                <div className="flex items-center gap-1 text-sm text-taupe">
                  <Users className="w-4 h-4" />
                  <span>{group.membersCount || group.members?.length || 0} members</span>
                </div>
                {!isMember(group) ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleJoinGroup(group.id);
                    }}
                    className="btn-primary text-sm px-4 py-1"
                  >
                    Join
                  </button>
                ) : (
                  <span className="text-sm text-sage font-medium">Joined</span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div>
          <button
            onClick={() => setSelectedGroup(null)}
            className="text-sage hover:underline mb-4 inline-flex items-center gap-2"
          >
            ← Back to Groups
          </button>
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold mb-2">{selectedGroup.title}</h2>
                <p className="text-taupe">{selectedGroup.description}</p>
              </div>
              {isMember(selectedGroup) && (
                <button
                  onClick={() => setShowPostModal(true)}
                  className="btn-primary inline-flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  New Post
                </button>
              )}
            </div>

            <div className="space-y-4">
              {selectedGroup.posts?.length === 0 ? (
                <p className="text-center text-taupe py-8">No posts yet. Be the first to post!</p>
              ) : (
                selectedGroup.posts?.map((post) => {
                  const postUser = users.find(u => u.id === post.userId);
                  return (
                    <div key={post.id} className="bg-offwhite p-4 rounded-lg">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 bg-sage rounded-full flex items-center justify-center text-white text-sm font-medium">
                          {postUser?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <div className="flex items-center gap-1">
                            <p className="font-medium text-sm">{postUser?.name || 'Anonymous'}</p>
                            {postUser?.verified && <VerifiedBadge />}
                          </div>
                          <p className="text-xs text-taupe">
                            {new Date(post.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <p className="text-sm">{post.text}</p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Create Post Modal */}
      <Modal
        isOpen={showPostModal}
        onClose={() => {
          setShowPostModal(false);
          setPostText('');
        }}
        title="Create Post"
      >
        <div className="space-y-4">
          <textarea
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            className="input-field"
            rows="6"
            placeholder="What's on your mind?"
          />
          <div className="flex gap-4">
            <button onClick={handleCreatePost} className="btn-primary flex-1">
              Post
            </button>
            <button
              onClick={() => {
                setShowPostModal(false);
                setPostText('');
              }}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

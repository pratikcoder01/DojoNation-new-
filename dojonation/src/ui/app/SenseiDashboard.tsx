import React, { useState, useEffect } from 'react';
import { Users, Award, Video, CheckCircle, XCircle, Clock, Eye } from 'lucide-react';
import { useAuth } from '../auth/AuthProvider';
import { BeltRequestService } from '../../services/belt.service';
import { supabase } from '../lib/supabase';
import type { BeltRequest, Profile as ProfileType } from '../types/database';

interface BeltRequestWithProfile extends BeltRequest {
    profiles?: {
        full_name: string;
        current_belt: string;
    };
}

export const SenseiDashboard: React.FC = () => {
    const { profile, user } = useAuth();
    const [pendingRequests, setPendingRequests] = useState<BeltRequestWithProfile[]>([]);
    const [dojoMembers, setDojoMembers] = useState<ProfileType[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedRequest, setSelectedRequest] = useState<BeltRequestWithProfile | null>(null);

    useEffect(() => {
        if (user && profile?.dojo_id) {
            loadDashboardData();
        }
    }, [user, profile]);

    const loadDashboardData = async () => {
        if (!user || !profile?.dojo_id) return;

        try {
            // Load pending belt requests
            const { data: requests, error: requestsError } = await BeltRequestService.getDojoBeltRequests(profile.dojo_id);
            if (!requestsError && requests) {
                setPendingRequests(requests);
            }

            // Load dojo members
            const { data: members, error: membersError } = await supabase
                .from('profiles')
                .select('*')
                .eq('dojo_id', profile.dojo_id)
                .order('respect_score', { ascending: false });
            if (!membersError && members) {
                setDojoMembers(members);
            }
        } catch (error) {
            console.error('Error loading dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleApproveRequest = async (requestId: string) => {
        if (!user) return;

        const { error } = await BeltRequestService.updateBeltRequest(requestId, 'approved', user.id);
        if (!error) {
            alert('Belt request approved successfully!');
            loadDashboardData();
            setSelectedRequest(null);
        } else {
            alert('Error approving request: ' + error.message);
        }
    };

    const handleRejectRequest = async (requestId: string) => {
        if (!user) return;

        const { error } = await BeltRequestService.updateBeltRequest(requestId, 'rejected', user.id);
        if (!error) {
            alert('Belt request rejected');
            loadDashboardData();
            setSelectedRequest(null);
        } else {
            alert('Error rejecting request: ' + error.message);
        }
    };

    if (loading) {
        return (
            <div className="w-full pb-20 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
            </div>
        );
    }

    if (!profile || profile.role !== 'sensei') {
        return (
            <div className="w-full pb-20 p-4">
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-center text-red-500">
                    Access denied. Sensei dashboard is only available to Sensei users.
                </div>
            </div>
        );
    }

    return (
        <div className="w-full pb-20 p-4">
            <h1 className="text-2xl font-bold text-white mb-6">Sensei Dashboard</h1>

            {/* Stats Overview */}
            <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                        <Users className="text-blue-500" size={20} />
                        <span className="text-slate-400 text-sm">Dojo Members</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{dojoMembers.length}</div>
                </div>
                <div className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3 mb-2">
                        <Award className="text-yellow-500" size={20} />
                        <span className="text-slate-400 text-sm">Pending Requests</span>
                    </div>
                    <div className="text-2xl font-bold text-white">{pendingRequests.length}</div>
                </div>
            </div>

            {/* Pending Belt Requests */}
            <div className="mb-6">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Clock className="text-yellow-500" size={18} />
                    Pending Belt Requests
                </h2>
                
                {pendingRequests.length === 0 ? (
                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 text-center text-slate-400">
                        No pending belt requests
                    </div>
                ) : (
                    <div className="space-y-3">
                        {pendingRequests.map(request => (
                            <div key={request.id} className="p-4 bg-slate-800 rounded-lg border border-slate-700">
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <div className="font-medium text-white">
                                            {request.profiles?.full_name || 'Unknown Student'}
                                        </div>
                                        <div className="text-sm text-slate-400">
                                            Current: {request.profiles?.current_belt || 'Unknown'} → Requested: {request.requested_belt}
                                        </div>
                                        <div className="text-xs text-slate-500 mt-1">
                                            {new Date(request.created_at).toLocaleDateString()}
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setSelectedRequest(request)}
                                        className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
                                    >
                                        <Eye size={16} className="text-slate-300" />
                                    </button>
                                </div>

                                {request.video_proof_url && (
                                    <div className="flex items-center gap-2 text-sm text-blue-400 mb-3">
                                        <Video size={14} />
                                        Video proof submitted
                                    </div>
                                )}

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleApproveRequest(request.id)}
                                        className="flex-1 p-2 bg-green-500/20 text-green-500 rounded-lg hover:bg-green-500/30 transition-colors flex items-center justify-center gap-1"
                                    >
                                        <CheckCircle size={16} />
                                        Approve
                                    </button>
                                    <button
                                        onClick={() => handleRejectRequest(request.id)}
                                        className="flex-1 p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/30 transition-colors flex items-center justify-center gap-1"
                                    >
                                        <XCircle size={16} />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Dojo Members */}
            <div>
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <Users className="text-blue-500" size={18} />
                    Dojo Members
                </h2>
                
                {dojoMembers.length === 0 ? (
                    <div className="p-4 bg-slate-800 rounded-lg border border-slate-700 text-center text-slate-400">
                        No dojo members yet
                    </div>
                ) : (
                    <div className="space-y-2">
                        {dojoMembers.map(member => (
                            <div key={member.id} className="p-3 bg-slate-800 rounded-lg border border-slate-700 flex items-center justify-between">
                                <div>
                                    <div className="font-medium text-white">{member.full_name}</div>
                                    <div className="text-sm text-slate-400">
                                        {member.current_belt} Belt • {member.years_training} years
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm font-medium text-blue-400">
                                        {member.respect_score} Respect
                                    </div>
                                    <div className="text-xs text-slate-500 capitalize">
                                        {member.role}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Request Detail Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-slate-900 rounded-xl p-6 w-full max-w-2xl border border-slate-700 max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-xl font-bold text-white">Belt Request Details</h3>
                            <button
                                onClick={() => setSelectedRequest(null)}
                                className="p-2 bg-slate-700 rounded-lg hover:bg-slate-600"
                            >
                                <XCircle size={16} className="text-slate-300" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-400">Student</label>
                                <div className="text-white font-medium">
                                    {selectedRequest.profiles?.full_name || 'Unknown'}
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-400">Belt Progression</label>
                                <div className="text-white">
                                    {selectedRequest.profiles?.current_belt || 'Unknown'} → {selectedRequest.requested_belt}
                                </div>
                            </div>

                            <div>
                                <label className="text-sm font-medium text-slate-400">Request Date</label>
                                <div className="text-white">
                                    {new Date(selectedRequest.created_at).toLocaleDateString()}
                                </div>
                            </div>

                            {selectedRequest.video_proof_url && (
                                <div>
                                    <label className="text-sm font-medium text-slate-400">Video Proof</label>
                                    <div className="mt-2">
                                        <video 
                                            src={selectedRequest.video_proof_url} 
                                            controls 
                                            className="w-full rounded-lg"
                                            style={{ maxHeight: '300px' }}
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => handleApproveRequest(selectedRequest.id)}
                                    className="flex-1 p-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    <CheckCircle size={18} />
                                    Approve Request
                                </button>
                                <button
                                    onClick={() => handleRejectRequest(selectedRequest.id)}
                                    className="flex-1 p-3 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                                >
                                    <XCircle size={18} />
                                    Reject Request
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

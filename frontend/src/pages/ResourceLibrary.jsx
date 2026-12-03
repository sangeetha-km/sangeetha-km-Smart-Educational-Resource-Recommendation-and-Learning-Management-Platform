import React, { useEffect, useState } from 'react';
import { Search, Filter, BookOpen, Sparkles, RefreshCw, X } from 'lucide-react';
import { api } from '../api/client';
import ResourceCard from '../components/ResourceCard';
import ResourceModal from '../components/ResourceModal';
import VideoModal from '../components/VideoModal';

export default function ResourceLibrary({ onNavigate }) {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [subject, setSubject] = useState('All');
  const [topic, setTopic] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [resourceType, setResourceType] = useState('All');
  const [metadata, setMetadata] = useState({ subjects: [], topics: [], types: [], difficulties: [] });
  const [selectedResource, setSelectedResource] = useState(null);
  const [watchingResource, setWatchingResource] = useState(null);

  useEffect(() => {
    api.getResourceMetadata().then(meta => setMetadata(meta)).catch(console.error);
  }, []);

  const loadResources = async () => {
    setLoading(true);
    try {
      const data = await api.getResources({
        search,
        subject,
        topic,
        difficulty,
        resource_type: resourceType
      });
      setResources(data);
    } catch (err) {
      console.error("Failed to load resources:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadResources();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, subject, topic, difficulty, resourceType]);

  const clearFilters = () => {
    setSearch('');
    setSubject('All');
    setTopic('All');
    setDifficulty('All');
    setResourceType('All');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Educational Resource Library
            </h1>
            <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
              {resources.length} Available
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Curated videos, interactive notes, PDFs, and practice questions across AI, Machine Learning, Data Science, and Cloud Computing.
          </p>
        </div>

        <button
          onClick={clearFilters}
          className="flex items-center gap-1.5 self-start md:self-auto rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 transition"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Reset Filters</span>
        </button>
      </div>

      {/* Filter and Search Bar Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, topic, or keyword (e.g. 'Python Arrays', 'Gradient Descent', 'ESP32')..."
            className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-xs focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          />
          {search && (
            <button 
              onClick={() => setSearch('')}
              className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Dropdowns Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {/* Subject Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Subject</label>
            <select
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Subjects</option>
              {metadata.subjects.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          {/* Topic Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Topic</label>
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Topics</option>
              {metadata.topics.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          {/* Difficulty Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Levels</option>
              {metadata.difficulties.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          {/* Resource Type Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">Format Type</label>
            <select
              value={resourceType}
              onChange={(e) => setResourceType(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white py-1.5 px-2.5 text-xs text-slate-700 focus:border-indigo-500 focus:outline-none"
            >
              <option value="All">All Formats</option>
              {metadata.types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Resources */}
      {loading ? (
        <div className="flex h-64 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        </div>
      ) : resources.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((resource) => (
            <ResourceCard
              key={resource.id}
              resource={resource}
              onSelect={(res) => setSelectedResource(res)}
              onWatch={(res) => setWatchingResource(res)}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-slate-300 mb-3" />
          <h3 className="text-base font-bold text-slate-900">No matching resources found</h3>
          <p className="mt-1 text-xs text-slate-500">
            Try adjusting your search query or reset the filters to see all available study materials.
          </p>
          <button
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            Clear All Filters
          </button>
        </div>
      )}

      {/* Video Player Modal */}
      {watchingResource && (
        <VideoModal
          resource={watchingResource}
          onClose={() => setWatchingResource(null)}
          onViewDetails={(res) => setSelectedResource(res)}
          onTakeQuiz={() => onNavigate('quizzes')}
        />
      )}

      {/* Resource Detail View Modal */}
      {selectedResource && (
        <ResourceModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
          onTakeQuiz={() => onNavigate('quizzes')}
        />
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { useBookStore } from '../store/bookStore';
import { Note } from '../types';

interface NotesSectionProps {
  bookId: string;
}

const NotesSection: React.FC<NotesSectionProps> = ({ bookId }) => {
  const { getBookById, addNote, updateNote, deleteNote } = useBookStore();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteChapter, setNewNoteChapter] = useState('');
  const [editContent, setEditContent] = useState('');

  const book = getBookById(bookId);
  const notes = book?.notes || [];

  const handleAddNote = () => {
    if (newNoteContent.trim()) {
      addNote(bookId, {
        content: newNoteContent.trim(),
        chapterTitle: newNoteChapter.trim() || undefined,
      });
      setNewNoteContent('');
      setNewNoteChapter('');
      setShowAddForm(false);
    }
  };

  const handleEditNote = (note: Note) => {
    setEditingNoteId(note.id);
    setEditContent(note.content);
  };

  const handleSaveEdit = () => {
    if (editingNoteId && editContent.trim()) {
      updateNote(editingNoteId, editContent.trim());
      setEditingNoteId(null);
      setEditContent('');
    }
  };

  const handleCancelEdit = () => {
    setEditingNoteId(null);
    setEditContent('');
  };

  const handleDeleteNote = (noteId: string) => {
    if (window.confirm('Are you sure you want to delete this note?')) {
      deleteNote(noteId);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const groupedNotes = notes.reduce((acc, note) => {
    const key = note.chapterTitle || 'General Notes';
    if (!acc[key]) {
      acc[key] = [];
    }
    acc[key].push(note);
    return acc;
  }, {} as Record<string, Note[]>);

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <h3>Notes ({notes.length})</h3>
        <button
          onClick={() => setShowAddForm(true)}
          style={{
            background: '#007bff',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '6px',
            cursor: 'pointer',
            fontSize: '14px'
          }}
        >
          ＋ Add Note
        </button>
      </div>

      {showAddForm && (
        <div style={{
          background: '#f8f9fa',
          padding: '16px',
          borderRadius: '8px',
          marginBottom: '24px'
        }}>
          <h4 style={{ marginBottom: '12px' }}>Add New Note</h4>
          <input
            type="text"
            placeholder="Chapter (optional)"
            value={newNoteChapter}
            onChange={(e) => setNewNoteChapter(e.target.value)}
            style={{
              width: '100%',
              padding: '8px 12px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              marginBottom: '12px'
            }}
          />
          <textarea
            placeholder="Write your note here..."
            value={newNoteContent}
            onChange={(e) => setNewNoteContent(e.target.value)}
            style={{
              width: '100%',
              minHeight: '100px',
              padding: '12px',
              border: '1px solid #ddd',
              borderRadius: '6px',
              marginBottom: '12px',
              resize: 'vertical'
            }}
          />
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={handleAddNote}
              disabled={!newNoteContent.trim()}
              style={{
                background: newNoteContent.trim() ? '#007bff' : '#ccc',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: newNoteContent.trim() ? 'pointer' : 'not-allowed'
              }}
            >
              Add Note
            </button>
            <button
              onClick={() => {
                setShowAddForm(false);
                setNewNoteContent('');
                setNewNoteChapter('');
              }}
              style={{
                background: 'none',
                border: '1px solid #ddd',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: 'pointer'
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {notes.length === 0 ? (
        <div style={{
          background: '#f8f9fa',
          padding: '32px',
          borderRadius: '8px',
          textAlign: 'center',
          color: '#666'
        }}>
          <h4>No notes yet</h4>
          <p>Start taking notes about this book to remember key insights and thoughts.</p>
        </div>
      ) : (
        <div>
          {Object.entries(groupedNotes).map(([chapterTitle, chapterNotes]) => (
            <div key={chapterTitle} style={{ marginBottom: '32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                <h4 style={{ marginRight: '12px' }}>{chapterTitle}</h4>
                <span style={{
                  background: '#e9ecef',
                  color: '#666',
                  padding: '2px 8px',
                  borderRadius: '12px',
                  fontSize: '12px'
                }}>
                  {chapterNotes.length}
                </span>
              </div>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {chapterNotes.map((note) => (
                  <div
                    key={note.id}
                    style={{
                      border: '1px solid #e0e0e0',
                      borderRadius: '8px',
                      padding: '16px'
                    }}
                  >
                    {editingNoteId === note.id ? (
                      <div>
                        <textarea
                          value={editContent}
                          onChange={(e) => setEditContent(e.target.value)}
                          style={{
                            width: '100%',
                            minHeight: '80px',
                            padding: '12px',
                            border: '1px solid #ddd',
                            borderRadius: '6px',
                            marginBottom: '12px',
                            resize: 'vertical'
                          }}
                        />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            onClick={handleSaveEdit}
                            style={{
                              background: '#007bff',
                              color: 'white',
                              border: 'none',
                              padding: '6px 12px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            Save
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            style={{
                              background: 'none',
                              border: '1px solid #ddd',
                              padding: '6px 12px',
                              borderRadius: '4px',
                              cursor: 'pointer',
                              fontSize: '12px'
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div style={{ 
                          display: 'flex', 
                          justifyContent: 'space-between', 
                          alignItems: 'flex-start',
                          marginBottom: '8px'
                        }}>
                          <span style={{ color: '#666', fontSize: '12px' }}>
                            {formatDate(note.createdAt)}
                            {note.updatedAt !== note.createdAt && ' (edited)'}
                          </span>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            <button
                              onClick={() => handleEditNote(note)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '4px',
                                fontSize: '14px'
                              }}
                            >
                              ✎
                            </button>
                            <button
                              onClick={() => handleDeleteNote(note.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '4px',
                                fontSize: '14px',
                                color: '#dc3545'
                              }}
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                        <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                          {note.content}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default NotesSection;
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Plus, Edit, Trash2, FileText, Search, PenTool, Type, Image } from 'lucide-react';
import { DrawingCanvas } from '../DrawingCanvas';

interface NotesPageProps {
  userEmail: string;
}

interface Note {
  id: string;
  title: string;
  content: string;
  type: 'text' | 'drawing';
  createdAt: string;
  updatedAt: string;
  drawingData?: string; // Base64 image data for drawings
}

export function NotesPage({ userEmail }: NotesPageProps) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [newNote, setNewNote] = useState({
    title: '',
    content: '',
    type: 'text' as 'text' | 'drawing',
  });

  useEffect(() => {
    const savedNotes = JSON.parse(localStorage.getItem(`notes_${userEmail}`) || '[]');
    setNotes(savedNotes);
  }, [userEmail]);

  const saveNotes = (updatedNotes: Note[]) => {
    setNotes(updatedNotes);
    localStorage.setItem(`notes_${userEmail}`, JSON.stringify(updatedNotes));
  };

  const addNote = (drawingData?: string) => {
    if (!newNote.title.trim()) return;
    if (newNote.type === 'text' && !newNote.content.trim()) return;
    if (newNote.type === 'drawing' && !drawingData) return;

    const note: Note = {
      id: Date.now().toString(),
      title: newNote.title.trim(),
      content: newNote.type === 'text' ? newNote.content.trim() : '',
      type: newNote.type,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...(newNote.type === 'drawing' && { drawingData })
    };

    saveNotes([note, ...notes]);
    setNewNote({ title: '', content: '', type: 'text' });
    setIsAddingNote(false);

    // Show success toast
    import('sonner@2.0.3').then(({ toast }) => {
      toast.success(`${note.type === 'drawing' ? '🎨' : '📝'} Note created successfully!`, {
        description: `"${note.title}" has been saved to your notes.`
      });
    });
  };

  const updateNote = (drawingData?: string) => {
    if (!editingNote || !editingNote.title.trim()) return;
    if (editingNote.type === 'text' && !editingNote.content.trim()) return;

    const updatedNote = {
      ...editingNote,
      updatedAt: new Date().toISOString(),
      ...(editingNote.type === 'drawing' && drawingData && { drawingData })
    };

    const updatedNotes = notes.map(note =>
      note.id === editingNote.id ? updatedNote : note
    );

    saveNotes(updatedNotes);
    setEditingNote(null);

    // Show success toast
    import('sonner@2.0.3').then(({ toast }) => {
      toast.success(`${updatedNote.type === 'drawing' ? '🎨' : '📝'} Note updated successfully!`, {
        description: `Changes to "${updatedNote.title}" have been saved.`
      });
    });
  };

  const deleteNote = (id: string) => {
    saveNotes(notes.filter(note => note.id !== id));
  };

  const startEditing = (note: Note) => {
    setEditingNote({ ...note });
  };

  const filteredNotes = notes.filter(note =>
    note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    note.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const truncateContent = (content: string, maxLength: number = 100) => {
    if (content.length <= maxLength) return content;
    return content.substring(0, maxLength) + '...';
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1>Notes</h1>
        <Dialog open={isAddingNote} onOpenChange={setIsAddingNote}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              New Note
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Note</DialogTitle>
              <DialogDescription>
                Create a text note or draw with digital tools.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="title">Title</Label>
                <Input
                  id="title"
                  value={newNote.title}
                  onChange={(e) => setNewNote({ ...newNote, title: e.target.value })}
                  placeholder="Enter note title"
                />
              </div>

              <Tabs 
                value={newNote.type} 
                onValueChange={(value) => setNewNote({ ...newNote, type: value as 'text' | 'drawing' })}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="text" className="flex items-center gap-2">
                    <Type className="w-4 h-4" />
                    Text Note
                  </TabsTrigger>
                  <TabsTrigger value="drawing" className="flex items-center gap-2">
                    <PenTool className="w-4 h-4" />
                    Drawing
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="text" className="space-y-4">
                  <div>
                    <Label htmlFor="content">Content</Label>
                    <Textarea
                      id="content"
                      value={newNote.content}
                      onChange={(e) => setNewNote({ ...newNote, content: e.target.value })}
                      placeholder="Write your note here..."
                      rows={8}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="drawing" className="space-y-4">
                  <DrawingCanvas
                    width={700}
                    height={500}
                    onSave={(dataUrl) => addNote(dataUrl)}
                  />
                </TabsContent>
              </Tabs>

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsAddingNote(false)}>
                  Cancel
                </Button>
                {newNote.type === 'text' ? (
                  <Button 
                    onClick={() => addNote()} 
                    disabled={!newNote.title.trim() || !newNote.content.trim()}
                  >
                    Create Note
                  </Button>
                ) : (
                  <div className="text-sm text-muted-foreground">
                    Use the save button in the drawing toolbar to create your note
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
        <Input
          placeholder="Search notes..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div className="text-center py-12">
          {searchTerm ? (
            <div className="text-muted-foreground">
              <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No notes found matching "{searchTerm}"</p>
              <p className="text-sm">Try a different search term</p>
            </div>
          ) : (
            <div className="text-muted-foreground">
              <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No notes yet</p>
              <p className="text-sm">Create your first note to get started</p>
            </div>
          )}
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredNotes.map((note) => (
            <Card key={note.id} className="h-fit hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-lg line-clamp-2 flex-1">{note.title}</CardTitle>
                  <Badge variant={note.type === 'drawing' ? 'default' : 'secondary'} className="ml-2">
                    {note.type === 'drawing' ? (
                      <>
                        <PenTool className="w-3 h-3 mr-1" />
                        Drawing
                      </>
                    ) : (
                      <>
                        <Type className="w-3 h-3 mr-1" />
                        Text
                      </>
                    )}
                  </Badge>
                </div>
                <div className="text-sm text-muted-foreground">
                  Created {new Date(note.createdAt).toLocaleDateString()}
                  {note.updatedAt !== note.createdAt && (
                    <span> • Updated {new Date(note.updatedAt).toLocaleDateString()}</span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                {note.type === 'drawing' ? (
                  <div className="mb-4">
                    {note.drawingData ? (
                      <img 
                        src={note.drawingData} 
                        alt="Drawing"
                        className="w-full h-32 object-cover rounded border"
                      />
                    ) : (
                      <div className="w-full h-32 bg-muted rounded border flex items-center justify-center">
                        <Image className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-sm mb-4 whitespace-pre-wrap">
                    {truncateContent(note.content)}
                  </p>
                )}
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => startEditing(note)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteNote(note.id)}
                    className="text-destructive hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Edit Note Dialog */}
      <Dialog open={!!editingNote} onOpenChange={() => setEditingNote(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Note</DialogTitle>
            <DialogDescription>
              Make changes to your note content and title.
            </DialogDescription>
          </DialogHeader>
          {editingNote && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="editTitle">Title</Label>
                <Input
                  id="editTitle"
                  value={editingNote.title}
                  onChange={(e) => setEditingNote({ ...editingNote, title: e.target.value })}
                  placeholder="Enter note title"
                />
              </div>

              {editingNote.type === 'text' ? (
                <div>
                  <Label htmlFor="editContent">Content</Label>
                  <Textarea
                    id="editContent"
                    value={editingNote.content}
                    onChange={(e) => setEditingNote({ ...editingNote, content: e.target.value })}
                    placeholder="Write your note here..."
                    rows={8}
                  />
                </div>
              ) : (
                <div>
                  <Label>Drawing</Label>
                  <DrawingCanvas
                    width={700}
                    height={500}
                    initialDrawing={editingNote.drawingData}
                    onSave={(dataUrl) => updateNote(dataUrl)}
                  />
                </div>
              )}

              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setEditingNote(null)}>
                  Cancel
                </Button>
                {editingNote.type === 'text' ? (
                  <Button
                    onClick={() => updateNote()}
                    disabled={!editingNote.title.trim() || !editingNote.content.trim()}
                  >
                    Save Changes
                  </Button>
                ) : (
                  <div className="text-sm text-muted-foreground">
                    Use the save button in the drawing toolbar to save your changes
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Table, Button, Popconfirm, Tag, Typography } from 'antd';
import toast from 'react-hot-toast';
import { fetchDeletedContacts, unblockDeletedContact } from '@/utils/api';

// Phone numbers / emails of deleted accounts. While listed here they can't
// log in or register again. Unblocking lets them sign up as a new account.
export default function DeletedContacts() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      setRows(await fetchDeletedContacts());
    } catch {
      toast.error('Failed to load deleted contacts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const unblock = async (id) => {
    setBusyId(id);
    try {
      await unblockDeletedContact(id);
      setRows((r) => r.filter((x) => x.id !== id));
      toast.success('Unblocked');
    } catch (e) {
      toast.error(e?.response?.data?.message || 'Failed to unblock');
    } finally {
      setBusyId(null);
    }
  };

  const columns = [
    {
      title: 'Type', dataIndex: 'type', width: 100,
      render: (t) => <Tag color={t === 'PHONE' ? 'green' : 'blue'}>{t === 'PHONE' ? 'Phone' : 'Email'}</Tag>,
    },
    { title: 'Contact', dataIndex: 'masked' },
    {
      title: 'User ID', dataIndex: 'userId', width: 110,
      render: (id) => (id ? <Link to={`/admin/user/${id}`}>#{id}</Link> : '—'),
    },
    {
      title: 'Deleted on', dataIndex: 'deletedAt', width: 200,
      render: (d) => new Date(d).toLocaleString(),
    },
    {
      title: '', key: 'action', width: 120,
      render: (_, row) => (
        <Popconfirm
          title="Unblock this contact?"
          description="They'll be able to sign up again as a new account."
          okText="Unblock"
          onConfirm={() => unblock(row.id)}
        >
          <Button size="small" loading={busyId === row.id}>Unblock</Button>
        </Popconfirm>
      ),
    },
  ];

  return (
    <div style={{ padding: 24 }}>
      <Typography.Title level={3} style={{ marginBottom: 4 }}>Deleted Contacts</Typography.Title>
      <Typography.Paragraph type="secondary">
        Phone numbers and emails from deleted accounts. They can't log in or create a new account
        while listed here. Only masked values are stored.
      </Typography.Paragraph>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={rows}
        loading={loading}
        pagination={{ pageSize: 20 }}
        locale={{ emptyText: 'No deleted contacts yet' }}
      />
    </div>
  );
}
